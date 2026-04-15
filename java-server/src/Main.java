import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Objects;

public class Main {
  public static void main(String[] args) throws Exception {
    int port = parsePort(args);

    HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
    server.createContext("/api/health", exchange -> json(exchange, 200, """
        {"ok":true}
        """));
    server.createContext("/api/stock/today", exchange -> {
      // 데모 응답 (실서비스에서는 외부 데이터 소스로 교체)
      String today = LocalDate.now().toString();
      json(exchange, 200, """
          {
            "asOf":"%s",
            "market":"KRX",
            "indices":[
              {"name":"KOSPI","value":2650.12,"change":18.45,"changePercent":0.70},
              {"name":"KOSDAQ","value":842.33,"change":-4.12,"changePercent":-0.49}
            ]
          }
          """.formatted(today));
    });

    server.start();
    System.out.println("Java API server listening on http://localhost:" + port);
    System.out.println("Endpoints:");
    System.out.println("  GET /api/health");
    System.out.println("  GET /api/stock/today");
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
}

