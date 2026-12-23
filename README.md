# DEADLANDS
Upload these files to the root of a GitHub repo (branch of your choice).
Open Actions > Build APK, wait for it to finish, download the `deadlands-apk` artifact, unzip and install.
The game is in `www/index.html`.

## Character art
Save the two SpriteCook images as `www/survivors.png` and `www/zombies.png`. The game cuts them apart at load.

Expansion code: www/world.js. MAP (M), RADIO (R).
Wi-Fi multiplayer: www/net.js. Main menu > Wi-Fi multiplayer.
Windows, furniture, cooking, water: www/features.js.

## Windows
Actions > Build EXE, then download `deadlands-exe`. Wi-Fi multiplayer works between PC and Android on the same network. Allow it through Windows Firewall.
