# PRISM — Interactive Algorithm Arena

Race two **pathfinding algorithms** (*A\*, Dijkstra, Greedy, BFS*) or **sorting algorithms** (*Quicksort, Mergesort, Heapsort, Shellsort*) head-to-head on identical inputs with live step, path, and memory counters.

**Live Demo:** https://berrring.github.io/prism/

## Backend (`backend/`) — C++20 Benchmark Engine & HTTP Server
Native microsecond-precision solver benchmark (`std::chrono::steady_clock`) with CMake and raw cross-platform socket HTTP server.
- `GET /api/health`
- `GET /api/duel/sort`

```bash
cd backend
g++ -std=c++20 -O2 src/engine.cpp tests/test_engine.cpp -o test_engine && ./test_engine
```
