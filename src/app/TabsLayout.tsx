import { Outlet } from 'react-router';
import { TabBar } from './TabBar';

export function TabsLayout() {
  return (
    <>
      <Outlet />
      <TabBar />
    </>
  );
}
