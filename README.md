[English](./README.md)

# LAN-POOL

A simple and fast LAN file-sharing tool.

Built with **Tauri + React**, LAN-POOL lets phones, computers, and other devices quickly access files from your computer over the local network — without uploading them to the cloud.

![LAN-POOL](./thumbnail.png)

## Introduction

**LAN-POOL** is a lightweight desktop file-sharing application.

Select a local folder and start sharing. LAN-POOL will generate a local network URL and QR code. Other devices on the same network can access the shared files directly through a web browser without installing any additional software.

Suitable for:

* Temporary file transfers between computers and phones
* File sharing between multiple devices on the same Wi-Fi network
* File distribution within home or office networks
* Scenarios where you do not want to upload files to third-party cloud services

## Features

* **LAN File Sharing**
  Files are served directly from your computer without being uploaded to the cloud.

* **Custom Shared Folder**
  Select any local folder you want to share.

* **Custom Port**
  Configure the local network service port as needed.

* **QR Code Access**
  Automatically generates a QR code so mobile devices can access shared files by scanning it.

* **One-Click Start / Stop**
  Start or stop file sharing without complicated configuration.

* **Multi-language Support**
  Supports Chinese, English, Japanese, Korean, French, and German.

## Usage

### 1. Select a Shared Folder

Open LAN-POOL, click **Select**, and choose the local folder you want to share.

### 2. Set the Port

You can use the default port or change it as needed.

For example:

```text
6300
```

### 3. Start Sharing

After starting the service, LAN-POOL will generate a local network address similar to:

```text
http://192.168.1.100:6300
```

A corresponding QR code will also be generated automatically.

### 4. Access from Other Devices

Make sure your phone, tablet, or another computer is connected to the **same LAN / Wi-Fi network** as the computer running LAN-POOL.

Then you can:

* Enter the sharing URL in a web browser
* Scan the QR code directly

You can then access the shared files.

## Download

Download the latest version from GitHub Releases:

[Download LAN-POOL](https://github.com/rfw/lan-pool/releases)

## Notes

When starting the sharing service for the first time, Windows may display a firewall prompt.

Please allow LAN-POOL through Windows Firewall. It is recommended to enable access for:

* Private networks
* Public networks

If network access is blocked, other devices on the LAN may not be able to open the sharing URL.

> LAN-POOL is primarily intended for use on trusted local networks.
> Avoid sharing folders containing sensitive information on untrusted public networks.

## FAQ

### Why can't other devices open the sharing URL?

First, open the generated sharing URL in a browser on the computer running LAN-POOL.

If it works on the host computer but cannot be accessed from other devices, check the following:

1. Make sure both devices are connected to the same LAN / Wi-Fi network
2. Make sure Windows Firewall allows LAN-POOL to access the network
3. Check whether the selected port is blocked by the firewall
4. Check whether AP Isolation / Client Isolation is enabled on your Wi-Fi network
5. Check whether a VPN, proxy, or virtual network adapter is affecting the local network address

### Why can't I access the page after scanning the QR code?

The QR code contains the local network sharing address.

Make sure your phone:

* Is connected to the same LAN as the computer
* Has not switched to mobile data
* Can access the computer's local IP address

### Are files uploaded to a server?

LAN-POOL is designed to share files directly over your local network.

Shared files are served by the computer running LAN-POOL, and other devices access them through the local network.

After the sharing service is stopped, the corresponding sharing URL will no longer be accessible.

## Development

Built with:

* Tauri
* React
* Rust
* Node.js / npm

### Install Dependencies

```bash
npm install
```

### Development Mode

```bash
npm run tauri dev
```

### Build the Desktop Application

```bash
npm run tauri build
```

Building a Tauri application requires Rust / Cargo and the corresponding system development environment for your platform.

## Project Name

**LAN-POOL**

Making LAN file sharing simpler and faster.
