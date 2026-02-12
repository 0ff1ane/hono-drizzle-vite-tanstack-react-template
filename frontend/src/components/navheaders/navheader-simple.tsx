import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Box,
  Burger,
  Button,
  Container,
  Divider,
  Drawer,
  Group,
  Menu,
  ScrollArea,
  Text,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";

import classes from "./navheader-simple.module.css";
import { api, getCurrentUserFn } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

const links = [
  {
    link: "/posts",
    label: "Posts",
  },
];

export function NavHeaderSimple() {
  const {
    location: { pathname },
  } = useRouterState();
  const navigate = useNavigate();

  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] =
    useDisclosure(false);

  const [isSigningOut, setIsSigningOut] = useState(false);
  const signout = useCallback(async () => {
    setIsSigningOut(true);
    try {
      const signoutResp = await api.auth.signout.$post();
      if (signoutResp.status === 200 || signoutResp.status === 401) {
        navigate({ to: "/" });
      }
    } catch (e) {
      console.error("Error signing out:", e);
    } finally {
      setIsSigningOut(false);
    }
  }, [navigate]);

  const meQuery = useQuery({
    queryKey: ["me-query"],
    queryFn: getCurrentUserFn,
  });
  const currentUser = useMemo(
    () => (meQuery.data && "id" in meQuery.data ? meQuery.data : null),
    [meQuery.data],
  );

  const mobileItems = links.map((link) => (
    <Link
      key={link.link}
      to={link.link}
      className={classes.link}
      onClick={closeDrawer}
    >
      <div
        className={
          pathname === link.link ? "underline decoration-blue-400" : ""
        }
      >
        {link.label}
      </div>
    </Link>
  ));

  const deskTopItems = (
    <>
      <Menu
        key="leads"
        trigger="click-hover"
        transitionProps={{ exitDuration: 0 }}
        withinPortal
      >
        {links.map((link) => (
          <Link
            key={link.link}
            to={link.link}
            className={classes.link}
            onClick={closeDrawer}
          >
            <div
              className={
                pathname === link.link
                  ? "underline underline-offset-4 decoration-[0.15rem] decoration-blue-400"
                  : ""
              }
            >
              {link.label}
            </div>
          </Link>
        ))}
      </Menu>
    </>
  );

  return (
    <nav role="navigation">
      <Box>
        <header className={classes.header}>
          <Container size="md" className={classes.inner}>
            <Group gap={5} visibleFrom="xs">
              <Link
                to={"/posts"}
                className={classes.link}
                style={{ paddingLeft: 0 }}
              >
                <Text fw={600}>Hono-Bun-Drizzle-React</Text>
              </Link>
              {deskTopItems}
            </Group>

            <Group visibleFrom="sm">
              <Text>{currentUser?.name ?? "Anonymous"}</Text>
              <Button
                variant="outline"
                loading={isSigningOut}
                loaderProps={{ type: "dots" }}
                onClick={signout}
              >
                Logout
              </Button>
            </Group>

            <Burger
              opened={drawerOpened}
              onClick={toggleDrawer}
              hiddenFrom="xs"
              size="sm"
              aria-label="Open Menu"
            />
          </Container>
        </header>
        <Drawer
          opened={drawerOpened}
          onClose={closeDrawer}
          size="xs"
          padding="md"
          title="Hono React Tanstack"
          hiddenFrom="sm"
          zIndex={1000000}
        >
          <ScrollArea h="calc(100vh - 80px" mx="-xs">
            {mobileItems}
            <Divider my="sm" />

            <Group justify="center" grow pb="xl">
              <Button
                variant="default"
                loading={isSigningOut}
                loaderProps={{ type: "dots" }}
                onClick={signout}
              >
                Log Out
              </Button>
            </Group>
          </ScrollArea>
        </Drawer>
      </Box>
    </nav>
  );
}
