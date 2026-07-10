fx_version 'cerulean'
game 'gta5'

author 'm3sk1'
description 'Garage app for LB Phone (m3_garages)'
version '1.0.0'

lua54 'yes'

shared_script '@ox_lib/init.lua'
shared_script 'config.lua'

client_script 'client/client.lua'

ui_page 'ui/dist/index.html'

files {
    'ui/dist/index.html',
    'ui/dist/**/*'
}

dependency 'ox_lib'
