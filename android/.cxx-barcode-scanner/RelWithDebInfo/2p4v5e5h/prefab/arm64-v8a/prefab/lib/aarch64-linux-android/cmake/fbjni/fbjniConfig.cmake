if(NOT TARGET fbjni::fbjni)
add_library(fbjni::fbjni SHARED IMPORTED)
set_target_properties(fbjni::fbjni PROPERTIES
    IMPORTED_LOCATION "C:/Users/Mega Pc/.gradle/caches/9.4.1/transforms/0d37482c98ed7cd8595dd12f961b0b05/transformed/fbjni-0.8.1/prefab/modules/fbjni/libs/android.arm64-v8a/libfbjni.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/Mega Pc/.gradle/caches/9.4.1/transforms/0d37482c98ed7cd8595dd12f961b0b05/transformed/fbjni-0.8.1/prefab/modules/fbjni/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

