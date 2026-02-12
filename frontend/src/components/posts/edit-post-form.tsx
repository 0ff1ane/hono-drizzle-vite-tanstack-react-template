import { useForm } from "@mantine/form";
import { Button, Group, Stack, Textarea, TextInput } from "@mantine/core";
import { useMutation } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { zod4Resolver } from "mantine-form-zod-resolver";

import {
  createPostSchema,
  type CreatePost,
  type UpdatePost,
} from "@server/schemas/posts";
import { addPostFn, updatePostFn } from "@/lib/queries/posts";

export default function EditPostForm({
  post,
  onClose,
  onSuccess,
}: {
  post: CreatePost | UpdatePost;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const addPostMutation = useMutation({
    mutationFn: addPostFn,
    onSuccess: (data) => {
      if ("success" in data && data.success) {
        notifications.show({
          color: "green",
          title: "Success",
          message: "Post added",
        });
        onSuccess();
      } else if ("errors" in data) {
        const errorMessages = data.errors
          .slice(0, 5)
          .map((err) => `${err.path?.[0]} : ${err.message}`)
          .join("\n");
        notifications.show({
          color: "red",
          title: "Error",
          message: errorMessages,
        });
      } else {
        notifications.show({
          color: "red",
          title: "Error",
          message: "Error adding post",
        });
      }
    },
    onError: () => {
      notifications.show({
        color: "red",
        title: "Error",
        message: "Error adding post",
      });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: updatePostFn,
    onSuccess: (data) => {
      if ("success" in data && data.success) {
        notifications.show({
          color: "green",
          title: "Success",
          message: "Post updated",
        });
        onSuccess();
      } else if ("errors" in data) {
        const errorMessages = data.errors
          .slice(0, 5)
          .map((err) => `${err.path?.[0]} : ${err.message}`)
          .join("\n");
        notifications.show({
          color: "red",
          title: "Error",
          message: errorMessages,
        });
      } else {
        notifications.show({
          color: "red",
          title: "Error",
          message: "Error updating post",
        });
      }
    },
    onError: () => {
      notifications.show({
        color: "red",
        title: "Error",
        message: "Error updating post",
      });
    },
  });

  const handleSavePost = () => {
    const formData = form.getValues();
    if (formData === null) {
      notifications.show({
        color: "red",
        title: "Error",
        message: "Error saving post",
      });
    } else if ("id" in formData) {
      updatePostMutation.mutate({
        id: formData.id,
        post: {
          id: formData.id,
          title: formData.title,
          content: formData.content,
        },
      });
    } else if (formData !== null) {
      addPostMutation.mutate({
        post: {
          title: formData.title,
          content: formData.content,
        },
      });
    }
  };

  const form = useForm<CreatePost | UpdatePost>({
    mode: "uncontrolled",
    validateInputOnChange: true,
    initialValues: post,
    validate: zod4Resolver(createPostSchema),
  });

  return (
    <form
      onChange={() => {
        const leadData = form.getValues();
      }}
      onSubmit={(e) => {
        e.preventDefault();
        handleSavePost();
      }}
    >
      <Stack gap="md">
        <TextInput
          required
          label="Title"
          placeholder="Enter title for post"
          key={form.key("title")}
          {...form.getInputProps("title")}
        />

        <Textarea
          rows={5}
          required
          label="Content"
          placeholder="Enter content for post"
          key={form.key("content")}
          {...form.getInputProps("content")}
        />
        <Group justify="flex-end" mt="md">
          <Button variant="subtle" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSavePost} disabled={!form.isValid()}>
            {"id" in post ? "Update Post" : "Add Post"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
