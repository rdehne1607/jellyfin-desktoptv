set(MAIN_TARGET JellyfinDesktop)

# Output binary name
set(MAIN_NAME jellyfin-desktoptv)

# Data directory name - also used for QCoreApplication::applicationName
# which determines QStandardPaths (cache, config, data dirs)
set(DATA_NAME jellyfin-desktoptv)

if(APPLE)
  set(MAIN_NAME "Jellyfin Desktop TV")
  set(DATA_NAME "Jellyfin Desktop TV")
elseif(WIN32)
  set(MAIN_NAME "Jellyfin Desktop TV")
  set(DATA_NAME "Jellyfin Desktop TV")
endif()

configure_file(src/shared/Names.cpp.in src/shared/Names.cpp @ONLY)
