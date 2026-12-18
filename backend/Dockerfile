FROM gcc:14 AS build
WORKDIR /app
COPY src ./src
RUN g++ -std=c++20 -O2 src/engine.cpp src/server.cpp -o prism_server

FROM debian:bookworm-slim
WORKDIR /app
COPY --from=build /app/prism_server .
EXPOSE 8084
CMD ["./prism_server"]
