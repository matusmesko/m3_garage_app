# m3_garage_app

A standalone **LB Phone** application for the [`m3_garages`](https://github.com/matusmesko/m3_garages) script. In the phone it shows all of a player's vehicles (personal and company), their status, and lets you set a GPS waypoint to the garage.

Built on the official template: <https://github.com/lbphone/lb-phone-app-template/tree/main/lb-reactts>

## Features
- **Vehicle list** – personal vehicles + vehicles of every company the player is a member of (from `character_groups`).
- **Status** of each vehicle: `In garage` / `Out` / `Impounded`.
- **Vehicle detail** – name, plate, VIN, owner/company, garage and status.
- **Set GPS** – button is active only when the vehicle is in a garage; sets a waypoint to that garage.

## Dependencies
- `lb-phone`
- `ox_lib`
- `m3_garages` 

## Installation
1. Put the `m3_garage_app` folder into `resources/`.
2. Build the UI:
   ```bash
   cd ui
   npm install
   npm run build
   ```
   The build is created in `ui/dist`.
3. In `server.cfg` (after `m3_garages`, `ox_lib` and `lb-phone`):
   ```
   ensure m3_garages
   ensure m3_garage_app
   ```

## Preview

![alt text](https://i.imgur.com/kFCcqOq.png)
![alt text](https://i.imgur.com/sq5K1Hn.png)
![alt text](https://i.imgur.com/zQ6TwjH.png)
![alt text](https://i.imgur.com/uJaXR9h.png)
