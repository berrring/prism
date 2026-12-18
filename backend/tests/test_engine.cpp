#include "engine.hpp"

#include <cassert>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> walls(20 * 10, 0);
    walls[4 * 20 + 10] = 1;
    walls[5 * 20 + 10] = 1;
    auto a = prism::solve_grid(20, 10, walls, {1, 5}, {18, 5}, "astar");
    auto b = prism::solve_grid(20, 10, walls, {1, 5}, {18, 5}, "dijkstra");
    assert(a.path_len > 0 && a.path_len == b.path_len);
    assert(a.steps <= b.steps);

    std::vector<int> data{42, 7, 19, 3, 88, 12, 5, 99, 1, 64};
    auto s1 = prism::benchmark_sort(data, "quick");
    auto s2 = prism::benchmark_sort(data, "merge");
    auto s3 = prism::benchmark_sort(data, "shell");
    assert(s1.sorted && s2.sorted && s3.sorted);
    std::cout << "PRISM C++20 tests PASSED (A* " << a.steps << " vs Dijkstra " << b.steps << " steps)\n";
    return 0;
}
