import React, { useState, useEffect } from 'react';
import {
  Folder,
  FileText,
  ArrowLeft,
  Search,
  Download,
  HardDrive,
  ServerCrash
} from 'lucide-react';

import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card.tsx";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table.tsx";
import { ScrollArea } from "@/components/ui/scroll-area.tsx";
import {useTranslation} from "react-i18next";
import {trackEvent} from "@/uitls/analytics.ts";

// 1. 定义文件信息的类型接口
// 这应该与 Rust 后端的 FileInfo 结构体一致
interface FileInfo {
  name: string;
  is_dir: boolean;
  size: string;
}

function Share() {
  const { t} = useTranslation();
  const [currentPath, setCurrentPath] = useState<string>("/");
  const [files, setFiles] = useState<FileInfo[]>([]); // 明确这是 FileInfo 数组
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null); // 可能是 string 或 null

  // 加载文件列表
  const fetchFiles = async (path: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/list?path=${encodeURIComponent(path)}`);
      if (!res.ok) {
        setError(t("share.error.ERR_CONNECT_FAILED"));
        return;
      }
      const data: FileInfo[] = await res.json(); // 断言返回的数据类型
      setFiles(data);
    } catch (err) {
      console.error(err);
      setError(t("share.error.ERR_READ_DIR_FAILED"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles(currentPath);
  }, [currentPath]);

  // 处理进入文件夹
  const handleEnterFolder = (folderName: string) => {
    const newPath = currentPath === "/" ? `/${folderName}` : `${currentPath}/${folderName}`;
    setCurrentPath(newPath);
    setSearchQuery("");
  };

  // 处理返回
  const handleBack = () => {
    if (currentPath === "/") return;
    const parts = currentPath.split("/").filter(Boolean);
    parts.pop();
    setCurrentPath(parts.length === 0 ? "/" : `/${parts.join("/")}`);
  };

  // 搜索过滤
  const filteredFiles = files.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 格式化文件大小辅助函数
  const formatSize = (file: FileInfo) => {
    if (file.is_dir) return "--";
    return file.size;
  };

  React.useEffect(() => {
    trackEvent('page_view', { page_title: 'Share' });
  }, [])

  return (
    <div className="h-screen p-4 md:p-8 flex justify-center">
      <title>{t("config.shareListTitle")}</title>
      <Card className="w-full max-w-5xl shadow-lg">
        <CardHeader className="gap-0">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                <HardDrive className="w-6 h-6 text-primary"/>
              </div>
              <div>
                <CardTitle className="text-xl">{t("config.shareListTitle")}</CardTitle>
              </div>
            </div>

            {/* 搜索框 */}
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
              <Input
                placeholder={t("share.ui.search_placeholder")}
                className="pl-8"
                value={searchQuery}
                // React 事件类型通常由 Input 组件自动推断，这里也可以显式写 (e: React.ChangeEvent<HTMLInputElement>)
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        {/* 导航栏 */}
        <div className="px-4 py-2 flex items-center gap-3 bg-slate-50/50 border-t border-b">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBack}
            disabled={currentPath === "/"}
            className="gap-1"
          >
            <ArrowLeft className="w-4 h-4"/>
            {t("share.ui.back_text")}
          </Button>

          <div className="flex-1 overflow-hidden">
            <span className="font-mono text-sm px-3 py-1 truncate max-w-full block w-fit text-muted-foreground dark:text-muted">
              {currentPath}
            </span>
          </div>
        </div>

        <CardContent className="p-0 flex-1 overflow-hidden">
          <ScrollArea className="h-full w-full">
            {error ? (
              <div className="flex flex-col items-center justify-center h-40 text-red-500 gap-2">
                <ServerCrash className="w-8 h-8"/>
                <p>{error}</p>
              </div>
            ) : filteredFiles.length === 0 && !loading ? (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <p>{t("share.ui.no_match")}</p>
              </div>
            ) : (
              <Table className={"table-fixed"}>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>{t("share.ui.file_name")}</TableHead>
                    <TableHead className="w-[100px] text-right">{t("share.ui.file_size")}</TableHead>
                    <TableHead className="w-[80px] text-center">{t("share.ui.file_action")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFiles.map((file, index) => (
                    <TableRow
                      key={index}
                      className="group cursor-pointer hover:bg-muted/40 transition-colors"
                      onClick={() => file.is_dir && handleEnterFolder(file.name)}
                    >
                      <TableCell>
                        {file.is_dir ? (
                          <Folder className="w-5 h-5 text-blue-500 fill-blue-500/20 mx-auto"/>
                        ) : (
                          <FileText className="w-5 h-5 text-slate-500 mx-auto"/>
                        )}
                      </TableCell>

                      <TableCell className="font-medium" title={file.name}>
                        <div className="w-full min-w-0 truncate">
                          {/*<span className={file.is_dir ? "text-blue-700" : "text-slate-700"}>*/}
                            {file.name}
                          {/*</span>*/}
                        </div>
                      </TableCell>

                      <TableCell className="text-right text-muted-foreground text-sm font-mono">
                        {formatSize(file)}
                      </TableCell>

                      <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                        {!file.is_dir && (
                          <Button asChild variant="ghost" size="icon"
                                  className="h-8 w-8 text-slate-500 hover:text-primary">
                            <a
                              href={`/files${currentPath === '/' ? '' : currentPath}/${file.name}`}
                              target="_blank"
                              download
                              rel="noreferrer"
                            >
                              <Download className="w-4 h-4"/>
                            </a>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

export default Share;