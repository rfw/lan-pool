import React, {useEffect} from 'react';
import { Toaster } from "@/components/ui/sonner"
import {closeSplashScreen} from "@/uitls";
import {Outlet} from "react-router";

const Layout: React.FC = () => {

  // 关闭加载页面
  useEffect(() => {
    closeSplashScreen();
  }, [])

  React.useEffect(() => {
    // 禁用右键
    const handlerMouse = (e: MouseEvent) => {
      e.preventDefault();
    };

    // 禁用快捷键
    const handlerKeyboard = (e: KeyboardEvent) => {
      const disabledShortcuts =
        ["F5", "F7", "F12"].includes(e.key) ||
        (e.altKey && ["ArrowLeft", "ArrowRight"].includes(e.key)) ||
        ((e.ctrlKey || e.metaKey) &&
          ["F", "G", "H", "J", "P", "Q", "R", "U"].includes(
            e.key.toUpperCase()
          ));
      disabledShortcuts && e.preventDefault();
    };

    const isProd = import.meta.env.PROD;

    if (isProd) {
      window.addEventListener("contextmenu", handlerMouse);
      window.addEventListener("keydown", handlerKeyboard, true);
      return () => {
        window.removeEventListener("contextmenu", handlerMouse);
        window.removeEventListener("keydown", handlerKeyboard, true);
      }
    }
  }, []);

  return (
    <>
      <Outlet />
      <Toaster
        position="top-center"
        toastOptions={{
          className: "!w-auto !max-w-[50%] !mx-auto",
        }}
      />
    </>
  );
};

export default Layout;