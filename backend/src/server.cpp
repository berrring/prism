#include "engine.hpp"

#include <cstring>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

#ifdef _WIN32
#include <winsock2.h>
#include <ws2tcpip.h>
using SocketFd = SOCKET;
#define CLOSE_SOCK closesocket
#else
#include <arpa/inet.h>
#include <netinet/in.h>
#include <sys/socket.h>
#include <unistd.h>
using SocketFd = int;
#define INVALID_SOCKET (-1)
#define CLOSE_SOCK close
#endif

static std::string make_response(const std::string& body, const std::string& status = "200 OK") {
    std::ostringstream oss;
    oss << "HTTP/1.1 " << status << "\r\n"
        << "Content-Type: application/json\r\n"
        << "Access-Control-Allow-Origin: *\r\n"
        << "Content-Length: " << body.size() << "\r\n"
        << "Connection: close\r\n\r\n"
        << body;
    return oss.str();
}

int main() {
#ifdef _WIN32
    WSADATA wsa{};
    WSAStartup(MAKEWORD(2, 2), &wsa);
#endif
    SocketFd srv = socket(AF_INET, SOCK_STREAM, 0);
    if (srv == INVALID_SOCKET) return 1;

    int opt = 1;
    setsockopt(srv, SOL_SOCKET, SO_REUSEADDR, reinterpret_cast<const char*>(&opt), sizeof(opt));

    sockaddr_in addr{};
    addr.sin_family = AF_INET;
    addr.sin_addr.s_addr = INADDR_ANY;
    addr.sin_port = htons(8084);
    if (bind(srv, reinterpret_cast<sockaddr*>(&addr), sizeof(addr)) < 0) return 1;
    listen(srv, 16);

    std::cout << "PRISM C++20 Benchmark API listening on :8084\n";

    while (true) {
        SocketFd cli = accept(srv, nullptr, nullptr);
        if (cli == INVALID_SOCKET) continue;
        char buf[4096]{};
        int n = recv(cli, buf, sizeof(buf) - 1, 0);
        if (n > 0) {
            std::string req(buf, n);
            std::string resp;
            if (req.find("GET /api/health") == 0) {
                resp = make_response("{\"service\":\"prism-cpp20\",\"status\":\"ok\"}");
            } else if (req.find("GET /api/duel/sort") == 0) {
                std::vector<int> data;
                for (int i = 200; i >= 1; --i) data.push_back((i * 37) % 199);
                auto a = prism::benchmark_sort(data, "quick");
                auto b = prism::benchmark_sort(data, "merge");
                std::ostringstream js;
                js << "{\"a\":{\"algo\":\"" << a.algo << "\",\"comps\":" << a.comparisons
                   << ",\"us\":" << a.elapsed_us << "},\"b\":{\"algo\":\"" << b.algo
                   << "\",\"comps\":" << b.comparisons << ",\"us\":" << b.elapsed_us << "}}";
                resp = make_response(js.str());
            } else {
                resp = make_response("{\"error\":\"not found\"}", "404 Not Found");
            }
            send(cli, resp.c_str(), static_cast<int>(resp.size()), 0);
        }
        CLOSE_SOCK(cli);
    }
}
