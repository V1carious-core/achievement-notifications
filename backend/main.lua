local logger = require("logger")
local millennium = require("millennium")

local function on_load()
    logger:info("[Achievement Notifications] Backend cargado en Millennium v" .. millennium.version())
    millennium.ready()
end

local function on_unload()
    logger:info("[Achievement Notifications] Plugin desinstalado")
end

local function on_frontend_loaded()
    logger:info("[Achievement Notifications] Frontend detectado y listo")
end

return {
    on_frontend_loaded = on_frontend_loaded,
    on_load = on_load,
    on_unload = on_unload,
}


