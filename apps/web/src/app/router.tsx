import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from '../pages/home/home-page.js';
import { NotFoundPage } from '../pages/not-found-page.js';

/**
 * 路由表：与《架构设计 v0.1.0》§7.2 页面映射一致。
 * M1 起依次挂载 /launch、/plan、/words、/reading、/speaking、/me 等页面。
 */
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
