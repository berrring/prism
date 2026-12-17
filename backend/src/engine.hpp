#pragma once

#include <cstdint>
#include <string>
#include <utility>
#include <vector>

namespace prism {

struct PathResult {
    std::string algo;
    std::size_t steps = 0;
    std::size_t path_len = 0;
    std::size_t max_frontier = 0;
    double elapsed_us = 0.0;
};

struct SortResult {
    std::string algo;
    std::size_t comparisons = 0;
    std::size_t writes = 0;
    double elapsed_us = 0.0;
    bool sorted = false;
};

PathResult solve_grid(
    int cols,
    int rows,
    const std::vector<int>& walls,
    std::pair<int, int> start,
    std::pair<int, int> goal,
    const std::string& algo
);

SortResult benchmark_sort(const std::vector<int>& input, const std::string& algo);

} // namespace prism
