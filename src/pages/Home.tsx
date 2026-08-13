import React from 'react';
import { Button } from "@/components/ui/button"
import {Check, Copy, Minus, QrCode, X } from "lucide-react"
import {getAppVersion, getWin, pickDir} from "@/uitls"
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput} from "@/components/ui/input-group.tsx";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import {QRCodeSVG} from "qrcode.react";
import { invoke } from "@tauri-apps/api/core";
import { toast } from "sonner"
import {cn} from "@/lib/utils.ts";
import config from "../../config";
import {UpdateDialog} from "@/components/update-dialog.tsx";
import {themeIsDarkMode} from "@/uitls/web.ts";
import {SERVER_ERRORS} from "@/constants/errorCodes.ts";
import {useTranslation} from "react-i18next";
import {trackEvent} from "@/uitls/analytics.ts";
import { getStore } from "@/store";
import { message } from "@tauri-apps/plugin-dialog";

const Home: React.FC = () => {
  const { t} = useTranslation();
  const [path, setPath] = React.useState(""); // 路径
  const [port, setPort] = React.useState(config.sharePort); // 端口
  const [shareUrl, setShareUrl] = React.useState("");
  const [version, setVersion] = React.useState('');
  const { copyToClipboard, isCopied } = useCopyToClipboard()
  const shard = Boolean(shareUrl);

  React.useEffect(() => {

    // 获取版本
    getAppVersion().then(setVersion);

    // 统计
    trackEvent('page_view', { page_title: 'Home' });
  }, [])

  // 最小化
  const minimize = async () => {
    const win = await getWin();
    if (!win) return;

    const store = await getStore();
    const hasConfirmed = await store.get("minimize_first_confirmed");

    if (!hasConfirmed) {
      // t("ui.please_select_path")
      await message(
        "关闭窗口后将最小化到系统托盘",
        {
          title: "提示",
          kind: "info",
        }
      );

      await store.set("minimize_first_confirmed", true);
      await store.save();
    }

    await win.hide();
  }

  // 关闭
  // const close = async () => {
  //   const win = await getWin();
  //   if (!win) return;
  //   await win.close();
  // }

  // 启动共享
  const startShared = async () => {
    if (!path) return toast.error(t("ui.please_select_path"));
    if (!port) return toast.error(t("ui.please_input_port"));

    try {
      const url = await invoke<string>("start_sharing", {
        path,
        port
      });
      setShareUrl(url);
    } catch (error: string | any) {
      console.error("启动失败 error:", error);
      const errorKey = SERVER_ERRORS[error] || SERVER_ERRORS.UNKNOWN_ERROR;
      const errorMessage = t(errorKey);
      console.error("启动失败:", errorMessage);
      toast.error(errorMessage);
    }

    trackEvent('button_click', { button_name: 'start_service' });
  }

  // 停止共享
  const stopShared = async () => {
    await invoke<string>("stop_sharing");
    setShareUrl("");
  }

  // 选择路径
  const selectPath = async () => {
    const dir = await pickDir();
    if (!dir) return;
    setPath(dir);
  }

  const isDarkMode = themeIsDarkMode();
  const qrCodeBgColor = isDarkMode ? "#bcbcbc" : "#ffffff";
  
  return (
    <div className={"h-screen w-full flex flex-col"}>
      <header className="flex justify-between items-center border-b border-border px-4 py-2" data-tauri-drag-region>
        <h1 className={"pointer-events-none"}>{t("config.appTitle")}
          &nbsp;&nbsp;<small className={"font-normal text-muted-foreground"}>{version}</small>
        </h1>
        <div className="flex gap-2">
          <Button className={"no-drag"} variant="ghost" size="icon" aria-label="Minimize" onClick={() => minimize()} data->
            <Minus />
          </Button>
          <Button className={"no-drag"}  variant="ghost" size="icon" aria-label="Close" onClick={() => minimize()}>
            <X />
          </Button>
        </div>
      </header>
      <main className="p-4 flex gap-4 flex-1">
        {/*left*/}
        <div className={"w-1/2 flex flex-col"}>
          <div className={"flex-1 space-y-5"}>
            <div className="grid w-full max-w-sm items-center gap-3">
              <Label htmlFor="port">{t("ui.port")}</Label>
              <Input
                type="number"
                id="port"
                disabled={shard}
                value={port}
                onChange={e => setPort(Number(e.target.value))}
                className={"bg-input2"}
                onBlur={e => {
                  const port = Number(e.target.value);
                  if (port < 10 || port > 65535) {
                    toast.error(t("ui.port_range", {range: "10-65535"}));
                    setPort(config.sharePort);
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
              />
            </div>
            <div className="grid w-full max-w-sm items-center gap-3">
              <Label htmlFor="path">{t("ui.path")}</Label>
              <div className="flex w-full max-w-sm items-center gap-2">
                <Input
                  type="path"
                  id={"path"}
                  disabled={shard}
                  value={path}
                  onChange={e => setPath(e.target.value)}
                  placeholder={t("ui.please_input_or_select_path")}
                  className={"bg-input2"}
                />
                <Button
                  type="submit"
                  variant="outline"
                  disabled={shard}
                  onClick={() => selectPath()}
                >
                  {t("ui.select")}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex justify-center">
            {
              shard
                ? <Button className={"w-full"} onClick={() => stopShared()}>
                  {t("ui.stop_shared")}
                </Button>
                : <Button className={"w-full"} onClick={() => startShared()}>
                  {t("ui.start_shared")}
                </Button>
            }
          </div>
        </div>

        {/*right*/}
        <div className={"border border-border border-dashed w-1/2 rounded"}>
          <div className="space-y-5 p-4">
            {/*状态*/}
            <div className="flex w-full items-center justify-between">
              <Label htmlFor="port">{t("ui.service_status")}</Label>
              <div className="flex items-center">
                <span className={cn("w-2 h-2 bg-green-500 rounded-full", {"bg-gray-500": !shard})}/>
                <span className={"ml-2 text-sm text-foreground"}>
                  {
                    shard
                      ? t("ui.service_started")
                      : t("ui.service_stopped")
                  }
                </span>
              </div>
            </div>


            {/*路径*/}
            <div className="grid w-full max-w-sm items-center gap-3">
              <Label htmlFor="url">{t("ui.share_url")}</Label>
              <InputGroup>
                <InputGroupInput value={shareUrl} disabled={true} className={"bg-input2"} />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    aria-label="Copy"
                    title="Copy"
                    size="icon-xs"
                    value={shareUrl}
                    onClick={() => {
                      copyToClipboard(shareUrl)
                    }}
                  >
                    {isCopied ? <Check /> : <Copy />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
            </div>

            {/*qrcode*/}
            <div className={"flex flex-col items-center"}>
              {shard ? (
                <div className="flex flex-col items-center gap-2">
                  <QRCodeSVG value={shareUrl || ""} marginSize={2} size={80} bgColor={qrCodeBgColor}/>
                  <p className={"text-xs text-muted-foreground text-center"}>{t("ui.share_qrcode_tip")}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 pt-4">
                  <QrCode size={64} opacity={0.2}/>
                  <p className={"text-xs text-muted-foreground center"}>{t("ui.waiting_shared")}</p>
                </div>
              )}
            </div>

          </div>
        </div>
      </main>

      <UpdateDialog />
    </div>
  );
};

export default Home;