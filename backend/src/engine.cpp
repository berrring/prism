#include "engine.hpp"

#include <algorithm>
#include <chrono>
#include <cmath>
#include <queue>
#include <unordered_map>
#include <unordered_set>

namespace prism {

namespace {
struct Node {
    int x = 0;
    int y = 0;
    int g = 0;
    int f = 0;
};

inline int idx(int x, int y, int cols) { return y * cols + x; }
inline int manhattan(int x, int y, std::pair<int, int> goal) {
    return std::abs(goal.first - x) + std::abs(goal.second - y);
}
} // namespace

PathResult solve_grid(
    int cols,
    int rows,
    const std::vector<int>& walls,
    std::pair<int, int> start,
    std::pair<int, int> goal,
    const std::string& algo
) {
    auto t0 = std::chrono::steady_clock::now();
    std::vector<Node> open;
    open.push_back({start.first, start.second, 0, manhattan(start.first, start.second, goal)});

    std::unordered_map<int, int> g_score;
    std::unordered_map<int, int> came_from;
    std::unordered_set<int> closed;
    g_score[idx(start.first, start.second, cols)] = 0;

    std::size_t steps = 0;
    std::size_t max_frontier = 1;

    constexpr int dx[4] = {1, -1, 0, 0};
    constexpr int dy[4] = {0, 0, 1, -1};

    while (!open.empty()) {
        max_frontier = std::max(max_frontier, open.size());
        if (algo == "astar") {
            std::sort(open.begin(), open.end(), [](const Node& a, const Node& b) { return a.f < b.f; });
        } else if (algo == "greedy") {
            std::sort(open.begin(), open.end(), [&](const Node& a, const Node& b) {
                return manhattan(a.x, a.y, goal) < manhattan(b.x, b.y, goal);
            });
        } else if (algo == "dijkstra") {
            std::sort(open.begin(), open.end(), [](const Node& a, const Node& b) { return a.g < b.g; });
        }

        Node cur = open.front();
        open.erase(open.begin());
        int cid = idx(cur.x, cur.y, cols);
        if (closed.contains(cid)) continue;
        closed.insert(cid);
        steps++;

        if (cur.x == goal.first && cur.y == goal.second) break;

        for (int k = 0; k < 4; ++k) {
            int nx = cur.x + dx[k];
            int ny = cur.y + dy[k];
            if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
            int nid = idx(nx, ny, cols);
            if (nid < static_cast<int>(walls.size()) && walls[nid] != 0) continue;
            if (closed.contains(nid)) continue;

            int ng = cur.g + 1;
            if (algo == "bfs" || !g_score.contains(nid) || ng < g_score[nid]) {
                g_score[nid] = ng;
                came_from[nid] = cid;
                open.push_back({nx, ny, ng, ng + manhattan(nx, ny, goal)});
            }
        }
    }

    std::size_t path_len = 0;
    int gid = idx(goal.first, goal.second, cols);
    if (came_from.contains(gid)) {
        int cur = gid;
        path_len = 1;
        while (came_from.contains(cur)) {
            cur = came_from[cur];
            path_len++;
        }
    }

    auto t1 = std::chrono::steady_clock::now();
    double us = std::chrono::duration<double, std::micro>(t1 - t0).count();
    return {algo, steps, path_len, max_frontier, us};
}

SortResult benchmark_sort(const std::vector<int>& input, const std::string& algo) {
    std::vector<int> a = input;
    std::size_t comps = 0;
    std::size_t writes = 0;
    auto t0 = std::chrono::steady_clock::now();

    if (algo == "quick") {
        auto qs = [&](auto& self, int l, int r) -> void {
            if (l >= r) return;
            int pivot = a[r];
            int i = l;
            for (int j = l; j < r; ++j) {
                comps++;
                if (a[j] < pivot) {
                    std::swap(a[i], a[j]);
                    writes += 2;
                    i++;
                }
            }
            std::swap(a[i], a[r]);
            writes += 2;
            self(self, l, i - 1);
            self(self, i + 1, r);
        };
        if (!a.empty()) qs(qs, 0, static_cast<int>(a.size()) - 1);
    } else if (algo == "merge") {
        std::vector<int> tmp(a.size());
        auto ms = [&](auto& self, int l, int r) -> void {
            if (l >= r) return;
            int m = (l + r) / 2;
            self(self, l, m);
            self(self, m + 1, r);
            int i = l, j = m + 1, k = l;
            while (i <= m && j <= r) {
                comps++;
                tmp[k++] = (a[i] <= a[j]) ? a[i++] : a[j++];
            }
            while (i <= m) tmp[k++] = a[i++];
            while (j <= r) tmp[k++] = a[j++];
            for (int p = l; p <= r; ++p) { a[p] = tmp[p]; writes++; }
        };
        if (!a.empty()) ms(ms, 0, static_cast<int>(a.size()) - 1);
    } else {
        for (std::size_t gap = a.size() / 2; gap > 0; gap /= 2) {
            for (std::size_t i = gap; i < a.size(); ++i) {
                int tmp = a[i];
                std::size_t j = i;
                while (j >= gap && (++comps, a[j - gap] > tmp)) {
                    a[j] = a[j - gap];
                    writes++;
                    j -= gap;
                }
                a[j] = tmp;
                writes++;
            }
        }
    }

    auto t1 = std::chrono::steady_clock::now();
    double us = std::chrono::duration<double, std::micro>(t1 - t0).count();
    return {algo, comps, writes, us, std::is_sorted(a.begin(), a.end())};
}

} // namespace prism
