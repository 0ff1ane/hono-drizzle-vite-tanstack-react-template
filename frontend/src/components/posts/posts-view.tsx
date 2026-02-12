import dayjs from "dayjs";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Table,
  Button,
  Modal,
  Group,
  Stack,
  ActionIcon,
  Title,
  Paper,
  Container,
  Text,
  Flex,
  Tooltip,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { XIcon, Pencil, NotebookPenIcon } from "lucide-react";

import {
  listPostsFn,
  deletePostFn,
  type ListPostsResponseItem,
} from "@/lib/queries/posts";
import type { CreatePost, UpdatePost } from "@server/schemas/posts";
import EditPostForm from "./edit-post-form";

export default function PostsView() {
  const postsQuery = useQuery({
    queryKey: ["posts"],
    queryFn: listPostsFn,
  });
  const posts = useMemo(() => postsQuery.data?.posts || [], [postsQuery.data]);

  const deletePostMutation = useMutation({
    mutationFn: deletePostFn,
    onSuccess: (data) => {
      if ("success" in data && data.success) {
        notifications.show({
          color: "green",
          title: "Success",
          message: "Post deleted",
        });
        postsQuery.refetch();
        setIsModalOpen(false);
      } else {
        notifications.show({
          color: "red",
          title: "Error",
          message: "Error deleting post",
        });
      }
    },
    onError: () => {
      notifications.show({
        color: "red",
        title: "Error",
        message: "Error deleting post",
      });
    },
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<CreatePost | UpdatePost | null>(
    null,
  );

  const handleOpenModal = (post: ListPostsResponseItem | null) => {
    if (post) {
      setFormData({
        id: post.id,
        title: post.title,
        content: post.content,
      });
    } else {
      setFormData({
        title: "",
        content: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleDeletePost = (post: ListPostsResponseItem) => {
    if (confirm("Are you sure you want to delete this post?")) {
      deletePostMutation.mutate({
        id: post.id,
      });
    }
  };

  const handleCloseModal = () => {
    setFormData(null);
    setIsModalOpen(false);
  };

  return (
    <Container size="4xl" my="sm">
      <Group justify="space-between" mb="md">
        <div>
          <Title order={1} size="xl" fw={500}>
            Posts
          </Title>
          <Text c="dimmed" size="sm">
            Add and manage posts
          </Text>
        </div>
        <Button
          leftSection={<NotebookPenIcon size={18} />}
          onClick={() => handleOpenModal(null)}
        >
          Add Post
        </Button>
      </Group>
      {postsQuery.isFetched && posts.length === 0 ? (
        <Paper shadow="sm" p="xl" withBorder>
          <Text ta="center" c="dimmed">
            No posts found. Add your first post to get started.
          </Text>
        </Paper>
      ) : (
        <Paper shadow="sm" p="md" withBorder>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Created At</Table.Th>
                <Table.Th>Title</Table.Th>
                <Table.Th>Content</Table.Th>
                <Table.Th>Actions</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {posts.map((post) => (
                <Table.Tr key={post.id}>
                  <Table.Td>
                    <Stack gap={0}>
                      <Text size="xs">
                        {dayjs(post.createdAt).format("MMM DD YYYY")}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {dayjs(post.createdAt).format("HH:mm A")}
                      </Text>
                    </Stack>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{post.title}</Text>
                  </Table.Td>
                  <Table.Td>
                    {post.content.split("\n").map((line, idx) => (
                      <Text key={idx} size="xs">
                        {line}
                      </Text>
                    ))}
                  </Table.Td>
                  <Table.Td>
                    <Flex gap="xs">
                      <Tooltip label="Edit Post">
                        <ActionIcon
                          variant="light"
                          color="blue"
                          onClick={() => handleOpenModal(post)}
                        >
                          <Pencil size={16} />
                        </ActionIcon>
                      </Tooltip>
                      <Tooltip label="Delete Post">
                        <ActionIcon
                          variant="light"
                          color="red"
                          onClick={() => handleDeletePost(post)}
                        >
                          <XIcon size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </Flex>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Paper>
      )}

      <Modal
        opened={isModalOpen}
        onClose={handleCloseModal}
        title={formData && "id" in formData ? "Edit Post" : "Add New Post"}
        size="md"
      >
        {formData !== null ? (
          <EditPostForm
            post={formData}
            onClose={handleCloseModal}
            onSuccess={() => {
              postsQuery.refetch();
              handleCloseModal();
            }}
          />
        ) : null}
      </Modal>
    </Container>
  );
}
