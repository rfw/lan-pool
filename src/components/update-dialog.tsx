/**
 * 升级软件
 */
import { useEffect, useState } from 'react';
import { check, Update } from '@tauri-apps/plugin-updater';
import { isTauri } from "@tauri-apps/api/core";
import { relaunch } from '@tauri-apps/plugin-process';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {getStore} from "@/store.ts";
import {useTranslation} from "react-i18next";

export function UpdateDialog() {
  const { t} = useTranslation();
  const [updateInfo, setUpdateInfo] = useState<Update | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  async function checkForUpdates() {
    if (!isTauri()) return;

    const update = await check();
    if (update) {
      // 检查用户是否点击过“忽略此版本”
      const store = await getStore();
      const ignoredVersion = await store.get("ignore_current_version_update");
      if (ignoredVersion === update.version) {
        return;
      }

      setUpdateInfo(update);
      setIsOpen(true);
    }
  }

  useEffect(() => {
    checkForUpdates();
  }, []);

  const handleUpdate = async () => {
    if (!updateInfo) return;

    setIsDownloading(true);
    let downloaded = 0;
    let contentLength = 0;

    try {
      await updateInfo.downloadAndInstall((event) => {
        switch (event.event) {
          case 'Started':
            contentLength = event.data.contentLength || 0;
            break;
          case 'Progress':
            downloaded += event.data.chunkLength;
            if (contentLength > 0) {
              const percent = Math.round((downloaded / contentLength) * 100);
              setDownloadProgress(percent);
            }
            break;
          case 'Finished':
            console.log('下载完成');
            break;
        }
      });

      // 安装完成后重启
      await relaunch();
    } catch (error) {
      console.error("更新失败:", error);
      setIsDownloading(false);
    }
  };

  const handleIgnore = async () => {
    if (updateInfo) {
      // 将当前版本号存入本地，以后不再提示该版本
      const store = await getStore();
      await store.set("ignore_current_version_update", updateInfo.version);
      await store.save();
    }
    setIsOpen(false);
  };

  if (!updateInfo) return null;

  return (
    <Dialog open={isOpen} onOpenChange={isDownloading ? undefined : setIsOpen} modal={true}>
      <DialogContent
        className="max-w-[425px]"
        onInteractOutside={e => e.preventDefault()}
        showCloseButton={!isDownloading}
      >
        <DialogHeader>
          <DialogTitle>{t("ui.upload_new_version")}: v{updateInfo.version}</DialogTitle>
          <DialogDescription>
            {t("ui.upload_release_date")}: {new Date(updateInfo.date || '').toLocaleDateString()}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {/* 更新日志 */}
          <div className="text-sm bg-muted p-3 rounded-md max-h-[150px] overflow-y-auto mb-4">
            {updateInfo.body || t("ui.upload_fixed_bugs")}
          </div>

          {/* 下载进度条 */}
          {isDownloading && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span>{t("ui.upload_downloading")}</span>
                <span>{downloadProgress}%</span>
              </div>
              <Progress value={downloadProgress} className="h-2" />
            </div>
          )}
        </div>

        <DialogFooter>
          {!isDownloading ? (
            <>
              <Button variant="ghost" onClick={handleIgnore}>
                {t("ui.upload_ignore_version")}
              </Button>
              <Button onClick={handleUpdate}>
                {t("ui.upload_download_install")}
              </Button>
            </>
          ) : (
            <Button disabled className="w-full">
              {t("ui.upload_please_wait")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}