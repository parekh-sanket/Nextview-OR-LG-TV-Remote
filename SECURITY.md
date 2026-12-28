# Security

Please do not write security problems in a public issue. Use **Security**, **Report a vulnerability** on the GitHub page of this project. If that is not there, open an issue that says only that you found something, without details.

What it protects: only devices in the home network that know the PIN can use the remote. Wrong PINs are slowed down.

What it does not: it uses plain `http`, so somebody who can listen on your Wi-Fi can read along. The first PIN, 1234, is public: change it under **More**. Never open the port to the internet.
