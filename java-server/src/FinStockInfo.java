import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class FinStockInfo {
  private static final HttpClient HTTP = HttpClient.newBuilder()
      .followRedirects(HttpClient.Redirect.NORMAL)
      .build();

  private static final Pattern ROW_ITEM = Pattern.compile(
      "<a\\s+href=\"/item/main\\.(?:nhn|naver)\\?code=(\\d+)\"[^>]*class=\"tltle\"[^>]*>([^<]+)</a>",
      Pattern.CASE_INSENSITIVE);

  private static final Pattern TD_NUMBER = Pattern.compile(
      "<td\\s+class=\"number\"[^>]*>([\\s\\S]*?)</td>",
      Pattern.CASE_INSENSITIVE);

  private static volatile StockSnapshot TOP100 = StockSnapshot.empty();

  public static void main(String[] args) throws Exception {
    int port = parsePort(args);

    HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
    server.createContext("/api/health", exchange -> json(exchange, 200, """
        {"ok":true}
        """));
    server.createContext("/api/lib-version", exchange -> {
      String tag = "lib:" + Valiables.version;
      json(exchange, 200, "{\"text\":\"" + jsonEscape(tag) + "\"}");
    });
    // 지수는 네이버 실시간 폴링 JSON — 요청마다 최신 반영 (HTML 스냅샷과 불일치 방지)
    server.createContext("/api/stock/today", exchange -> {
      try {
        MarketOverview m = fetchMarketOverviewFromNaver();
        json(exchange, 200, m.toJson());
      } catch (Exception e) {
        System.err.println("/api/stock/today: " + e.getMessage());
        json(exchange, 502, "{\"error\":\"" + jsonEscape(e.getMessage()) + "\"}");
      }
    });
    server.createContext("/api/stock/top100", exchange -> json(exchange, 200, TOP100.toJson()));

    // 5분마다 네이버증권 시총 상위 100 (listen 전에 1회 실행)
    ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor(r -> {
      Thread t = new Thread(r, "naver-stock-top100-fetcher");
      t.setDaemon(true);
      return t;
    });

    Runnable job = () -> {
      try {
        TOP100 = fetchTopFromNaver(100);
        System.out.println("[batch] updated top100 at " + TOP100.asOf);
      } catch (Exception e) {
        System.err.println("[batch] failed to update top100: " + e.getMessage());
      }
    };
    job.run();
    scheduler.scheduleAtFixedRate(job, 5, 5, TimeUnit.MINUTES);

    server.start();

    System.out.println("Java API server listening on http://localhost:" + port);
    System.out.println("Endpoints:");
    System.out.println("  GET /api/health");
    System.out.println("  GET /api/lib-version");
    System.out.println("  GET /api/stock/today");
    System.out.println("  GET /api/stock/top100");
  }

  private static int parsePort(String[] args) {
    for (int i = 0; i < args.length; i++) {
      if (Objects.equals(args[i], "--port") && i + 1 < args.length) {
        try {
          return Integer.parseInt(args[i + 1]);
        } catch (NumberFormatException ignored) {
          // fall through
        }
      }
    }
    return 8080;
  }

  private static void json(HttpExchange exchange, int status, String jsonBody) throws IOException {
    Headers headers = exchange.getResponseHeaders();
    headers.set("Content-Type", "application/json; charset=utf-8");
    // 프론트(3000)에서 호출할 수 있도록 간단 CORS 허용(데모)
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");

    if ("OPTIONS".equalsIgnoreCase(exchange.getRequestMethod())) {
      exchange.sendResponseHeaders(204, -1);
      exchange.close();
      return;
    }

    byte[] bytes = jsonBody.strip().getBytes(StandardCharsets.UTF_8);
    exchange.sendResponseHeaders(status, bytes.length);
    try (OutputStream os = exchange.getResponseBody()) {
      os.write(bytes);
    } finally {
      exchange.close();
    }
  }

  /** 네이버 실시간 폴링 API(JSON, UTF-8) */
  private static String fetchUtf8(String urlString) throws IOException {
    URI uri = URI.create(urlString);
    HttpRequest req = HttpRequest.newBuilder(uri)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) JavaHttpClient")
        .header("Accept", "application/json, text/plain, */*")
        .header("Referer", "https://finance.naver.com/")
        .GET()
        .build();
    final HttpResponse<byte[]> res;
    try {
      res = HTTP.send(req, HttpResponse.BodyHandlers.ofByteArray());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new IOException("interrupted", e);
    }
    if (res.statusCode() < 200 || res.statusCode() >= 300) {
      throw new IOException("HTTP " + res.statusCode());
    }
    return new String(res.body(), StandardCharsets.UTF_8);
  }

  private static String fetchHtml(String urlString) throws IOException {
    URI uri = URI.create(urlString);
    HttpRequest req = HttpRequest.newBuilder(uri)
        .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) JavaHttpClient")
        .header("Accept", "text/html,application/xhtml+xml")
        .header("Accept-Language", "ko-KR,ko;q=0.9,en;q=0.8")
        .header("Referer", "https://finance.naver.com/")
        .GET()
        .build();
    final HttpResponse<byte[]> res;
    try {
      res = HTTP.send(req, HttpResponse.BodyHandlers.ofByteArray());
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
      throw new IOException("interrupted", e);
    }
    if (res.statusCode() < 200 || res.statusCode() >= 300) {
      throw new IOException("HTTP " + res.statusCode());
    }
    return new String(res.body(), java.nio.charset.Charset.forName("MS949"));
  }

  /**
   * 브라우저와 동일한 실시간 지수 (HTML의 #now_value는 초기 스냅샷일 수 있음).
   * nv,cv는 1/100 단위, cr은 퍼센트.
   */
  private static IndexRow parseIndexPollingJson(String json, String displayName) throws IOException {
    Matcher m = Pattern.compile("\"nv\":(\\d+),\"cv\":(-?\\d+),\"cr\":(-?[0-9.]+)").matcher(json);
    if (!m.find()) {
      throw new IOException("polling nv/cv/cr not found for " + displayName);
    }
    double value = Long.parseLong(m.group(1)) / 100.0;
    double change = Long.parseLong(m.group(2)) / 100.0;
    double pct = Double.parseDouble(m.group(3));
    return new IndexRow(displayName, value, change, pct);
  }

  private static long extractTradeValueMillionFromKospiPoll(String kospiPollJson) {
    Matcher m = Pattern.compile("\"aa\":(\\d+)").matcher(kospiPollJson);
    if (m.find()) {
      return Long.parseLong(m.group(1));
    }
    return 0;
  }

  private static MarketOverview fetchMarketOverviewFromNaver() throws IOException {
    String kospiPoll =
        fetchUtf8("https://polling.finance.naver.com/api/realtime?query=SERVICE_INDEX:KOSPI");
    IndexRow kospi = parseIndexPollingJson(kospiPoll, "코스피");
    long tradeMillion = extractTradeValueMillionFromKospiPoll(kospiPoll);

    String kosdaqPoll =
        fetchUtf8("https://polling.finance.naver.com/api/realtime?query=SERVICE_INDEX:KOSDAQ");
    IndexRow kosdaq = parseIndexPollingJson(kosdaqPoll, "코스닥");

    String k200Poll =
        fetchUtf8("https://polling.finance.naver.com/api/realtime?query=SERVICE_INDEX:KPI200");
    IndexRow k200 = parseIndexPollingJson(k200Poll, "코스피200");

    List<IndexRow> indices = new ArrayList<>();
    indices.add(kospi);
    indices.add(kosdaq);
    indices.add(k200);

    String kospiHtml = fetchHtml("https://finance.naver.com/sise/sise_index.naver?code=KOSPI");
    int rise = 0;
    int fall = 0;
    Matcher mr = Pattern.compile("class=\"lst2\"[^>]*>.*?<a[^>]*><span>(\\d+)</span>", Pattern.DOTALL).matcher(kospiHtml);
    if (mr.find()) {
      rise = Integer.parseInt(mr.group(1));
    }
    Matcher mf = Pattern.compile("class=\"lst4\"[^>]*>.*?<a[^>]*><span>(\\d+)</span>", Pattern.DOTALL).matcher(kospiHtml);
    if (mf.find()) {
      fall = Integer.parseInt(mf.group(1));
    }

    List<InvestorRow> inv = new ArrayList<>();
    Matcher mi = Pattern.compile("<dd class=\"dd\">([^<]+)<br><span class=\"(?:up|dn)\">([+\\-]?[0-9,]+)<span>억</span></span></dd>")
        .matcher(kospiHtml);
    while (mi.find() && inv.size() < 3) {
      String label = mi.group(1).trim();
      long v = parseLongLoose(mi.group(2));
      String note = v >= 0 ? "순매수" : "순매도";
      inv.add(new InvestorRow(label, v, note));
    }

    return new MarketOverview(OffsetDateTime.now().toString(), indices, tradeMillion, rise, fall, inv);
  }

  private static StockSnapshot fetchTopFromNaver(int limit) throws Exception {
    int target = Math.max(1, Math.min(200, limit));
    List<StockItem> items = new ArrayList<>(target);

    for (int page = 1; page <= 10 && items.size() < target; page++) {
      URI uri = URI.create("https://finance.naver.com/sise/sise_market_sum.nhn?sosok=0&page=" + page);
      String html = fetchHtml(uri.toString());

      String[] rows = html.split("(?i)<tr");
      for (String row : rows) {
        if (items.size() >= target) break;

        Matcher m = ROW_ITEM.matcher(row);
        if (!m.find()) continue;

        String code = m.group(1);
        String name = decodeHtml(m.group(2)).trim();

        List<String> nums = new ArrayList<>();
        Matcher td = TD_NUMBER.matcher(row);
        while (td.find()) {
          String raw = td.group(1);
          String text = raw.replaceAll("<[^>]+>", "").replace("&nbsp;", " ").trim();
          if (!text.isBlank()) nums.add(text);
        }

        long price = nums.size() > 0 ? parseLongLoose(nums.get(0)) : 0;
        long change = nums.size() > 1 ? parseLongLoose(nums.get(1)) : 0;
        double changePercent = nums.size() > 2 ? parseDoubleLoose(nums.get(2)) : 0.0;
        long volume = nums.size() > 7 ? parseLongLoose(nums.get(7)) : 0;

        int rank = items.size() + 1; // 시가총액 순위 (페이지 순서 기준)
        items.add(new StockItem(rank, code, name, price, change, changePercent, volume));
      }
    }

    if (items.isEmpty()) {
      throw new IOException("No items parsed (markup may have changed)");
    }

    return new StockSnapshot(OffsetDateTime.now().toString(), items);
  }

  private static long parseLongLoose(String s) {
    String cleaned = s.replaceAll("[^0-9\\-]", "");
    if (cleaned.isBlank() || "-".equals(cleaned)) return 0;
    try {
      return Long.parseLong(cleaned);
    } catch (NumberFormatException e) {
      return 0;
    }
  }

  private static double parseDoubleLoose(String s) {
    String cleaned = s.replaceAll("[^0-9\\-\\.]", "");
    if (cleaned.isBlank() || "-".equals(cleaned)) return 0.0;
    try {
      return Double.parseDouble(cleaned);
    } catch (NumberFormatException e) {
      return 0.0;
    }
  }

  private static String decodeHtml(String s) {
    return s
        .replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'");
  }

  private static String jsonEscape(String s) {
    StringBuilder sb = new StringBuilder(s.length() + 16);
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      switch (c) {
        case '"': sb.append("\\\""); break;
        case '\\': sb.append("\\\\"); break;
        case '\n': sb.append("\\n"); break;
        case '\r': sb.append("\\r"); break;
        case '\t': sb.append("\\t"); break;
        default:
          if (c < 0x20) sb.append(String.format("\\u%04x", (int) c));
          else sb.append(c);
      }
    }
    return sb.toString();
  }

  private record IndexRow(String name, double value, double change, double changePercent) {
    String toJson() {
      return "{\"name\":\"" + jsonEscape(name) + "\",\"value\":"
          + String.format(Locale.US, "%.2f", value)
          + ",\"change\":" + String.format(Locale.US, "%.2f", change)
          + ",\"changePercent\":" + String.format(Locale.US, "%.2f", changePercent) + "}";
    }
  }

  private record InvestorRow(String label, long valueEok, String note) {
    String toJson() {
      return "{\"label\":\"" + jsonEscape(label) + "\",\"valueEok\":" + valueEok
          + ",\"note\":\"" + jsonEscape(note) + "\"}";
    }
  }

  private record MarketOverview(
      String asOf,
      List<IndexRow> indices,
      long tradeValueMillion,
      int riseCount,
      int fallCount,
      List<InvestorRow> investors) {
    String toJson() {
      StringBuilder sb = new StringBuilder(512);
      sb.append("{\"asOf\":\"").append(jsonEscape(asOf)).append("\",\"market\":\"KRX\",\"tradeValueMillion\":")
          .append(tradeValueMillion)
          .append(",\"riseCount\":")
          .append(riseCount)
          .append(",\"fallCount\":")
          .append(fallCount)
          .append(",\"indices\":[");
      for (int i = 0; i < indices.size(); i++) {
        if (i > 0) {
          sb.append(',');
        }
        sb.append(indices.get(i).toJson());
      }
      sb.append("],\"investors\":[");
      for (int i = 0; i < investors.size(); i++) {
        if (i > 0) {
          sb.append(',');
        }
        sb.append(investors.get(i).toJson());
      }
      sb.append("]}");
      return sb.toString();
    }
  }

  private record StockItem(int rank, String code, String name, long price, long change, double changePercent, long volume) {
    String toJson() {
      return "{"
          + "\"rank\":" + rank + ","
          + "\"code\":\"" + jsonEscape(code) + "\","
          + "\"name\":\"" + jsonEscape(name) + "\","
          + "\"price\":" + price + ","
          + "\"change\":" + change + ","
          + "\"changePercent\":" + String.format(java.util.Locale.US, "%.4f", changePercent) + ","
          + "\"volume\":" + volume
          + "}";
    }
  }

  private record StockSnapshot(String asOf, List<StockItem> items) {
    static StockSnapshot empty() {
      return new StockSnapshot(OffsetDateTime.now().toString(), List.of());
    }

    String toJson() {
      StringBuilder sb = new StringBuilder(256);
      sb.append("{\"asOf\":\"").append(jsonEscape(asOf)).append("\",\"items\":[");
      for (int i = 0; i < items.size(); i++) {
        if (i > 0) sb.append(',');
        sb.append(items.get(i).toJson());
      }
      sb.append("]}");
      return sb.toString();
    }
  }
}

