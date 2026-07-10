local function vehLabel(model)
    local name = GetLabelText(GetDisplayNameFromVehicleModel(model))
    if not name or name == '' or name == 'NULL' then
        name = GetDisplayNameFromVehicleModel(model)
    end
    return name
end

local function SendAppMessage(action, data)
    exports['lb-phone']:SendCustomAppMessage(Config.Identifier, { action = action, data = data })
end

local function AddApp()
    local url = GetResourceMetadata(GetCurrentResourceName(), 'ui_page', 0)

    local added, err = exports['lb-phone']:AddCustomApp({
        identifier  = Config.Identifier,
        name        = Config.Name,
        description = Config.Description,
        developer   = Config.Developer,
        defaultApp  = Config.DefaultApp,
        size        = 12000,

        ui   = url:find('http') and url or GetCurrentResourceName() .. '/' .. url,
        icon = url:find('http') and url .. '/public/icon.svg'
                or 'https://cfx-nui-' .. GetCurrentResourceName() .. '/ui/dist/icon.svg',

        fixBlur = true,

        onOpen = function()
            SendAppMessage('refresh', true)
        end,
    })

    if not added then
        print('[m3_garage_app] Failed to add app:', err)
    end
end

CreateThread(function()
    while GetResourceState('lb-phone') ~= 'started' do Wait(500) end
    Wait(1000)
    AddApp()
end)

AddEventHandler('onResourceStart', function(resource)
    if resource == 'lb-phone' then AddApp() end
end)

RegisterNUICallback('getConfig', function(_, cb)
    cb({ usePolice = Config.UsePolice ~= false })
end)

RegisterNUICallback('getVehicles', function(_, cb)
    local vehicles = lib.callback.await('m3_garages:getAllVehicles', false) or {}
    for _, v in ipairs(vehicles) do
        v.label = vehLabel(v.model)
    end
    cb(vehicles)
end)

RegisterNUICallback('setGps', function(data, cb)
    if data and data.x and data.y then
        SetNewWaypoint(data.x + 0.0, data.y + 0.0)
        cb(true)
    else
        cb(false)
    end
end)
