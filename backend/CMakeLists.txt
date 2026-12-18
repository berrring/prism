cmake_minimum_required(VERSION 3.20)
project(prism_engine LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

add_library(prism_core src/engine.cpp)
target_include_directories(prism_core PUBLIC src)

add_executable(prism_server src/server.cpp)
target_link_libraries(prism_server PRIVATE prism_core)
if (WIN32)
  target_link_libraries(prism_server PRIVATE ws2_32)
endif()

add_executable(test_engine tests/test_engine.cpp)
target_link_libraries(test_engine PRIVATE prism_core)
