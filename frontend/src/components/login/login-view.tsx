import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { UserIcon, MailIcon, LockIcon } from "lucide-react";
import {
  Container,
  Title,
  Paper,
  Stack,
  TextInput,
  PasswordInput,
  Button,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";

import { api } from "@/lib/api";

export default function LoginView() {
  const navigate = useNavigate({ from: "/" });

  const [stage, setStage] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isFetching, setIsFetching] = useState(false);

  const doLogin = async () => {
    const resp = await api.auth.signin.$post({ json: { email, password } });
    if (resp.ok) {
      navigate({ to: "/posts" });
    } else {
      const respJson = (await resp.json()) as {
        code?: string;
        message?: string;
      };
      const message =
        respJson.code && respJson.message
          ? respJson.message
          : "Check your username/password or signup if you don't have an account";
      notifications.show({
        color: "red",
        title: "Could not login",
        message,
      });
    }
  };

  const doSignup = async () => {
    const resp = await api.auth.signup.$post({
      json: { name, email, password },
    });
    const respJson = await resp.json();
    if ("success" in respJson && respJson.success) {
      notifications.show({
        color: "green",
        title: "Account created",
        message: "Account has been created. Login with your email and password",
      });
      setStage("login");
    } else {
      const errorJson = respJson as {
        code?: string;
        message?: string;
      };
      const message =
        errorJson.code && errorJson.message
          ? errorJson.message
          : "Check your username/password or signup if you already have an account";
      notifications.show({
        color: "red",
        title: "Unable to register a new account",
        message,
      });
    }
  };

  const handleClick = async (e: React.SubmitEvent) => {
    try {
      e.preventDefault();
      setIsFetching(true);
      if (stage === "login") {
        await doLogin();
      } else {
        await doSignup();
      }
    } catch (e) {
      console.error(e);
      notifications.show({
        color: "red",
        title: `Could not ${stage}`,
        message:
          "Check your username/password or signup if you don't have an account",
      });
    } finally {
      setIsFetching(false);
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center" mb="md" fw={500}>
        Welcome to Hono React Tanstack Template!
      </Title>

      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={handleClick}>
          <Stack gap="md">
            {stage === "signup" && (
              <TextInput
                label="Name"
                placeholder="Your name"
                required
                value={name}
                onChange={(e) => setName(e.currentTarget.value)}
                leftSection={<UserIcon size={16} />}
              />
            )}

            <TextInput
              label="Email"
              placeholder="your@email.com"
              required
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              leftSection={<MailIcon size={16} />}
            />

            <PasswordInput
              label="Password"
              placeholder="Your password"
              required
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              leftSection={<LockIcon size={16} />}
            />

            {stage === "login" ? (
              <Button
                mt="xl"
                fullWidth
                type="submit"
                loading={isFetching}
                disabled={isFetching}
                loaderProps={{ type: "dots" }}
              >
                {isFetching ? "Signing in.." : "Sign in"}
              </Button>
            ) : (
              <Button
                mt="xl"
                fullWidth
                type="submit"
                loading={isFetching}
                disabled={isFetching}
                loaderProps={{ type: "dots" }}
              >
                {isFetching ? "Registering.." : "Register Account"}
              </Button>
            )}
          </Stack>
        </form>
      </Paper>
      <div
        className="text-gray-600 text-sm underline text-center pt-10 cursor-pointer"
        onClick={() =>
          stage === "login" ? setStage("signup") : setStage("login")
        }
      >
        {stage === "login"
          ? "Don't have an account? Sign up"
          : "Already have an account? Login"}
      </div>
    </Container>
  );
}
