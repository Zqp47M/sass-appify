import { Container, Title, Text, Button, Stack, Paper, Group } from '@mantine/core';
import { IconLogout, IconFolderOpen } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container size="lg" py="xl">
      <Paper withBorder shadow="sm" p="xl" radius="md">
        <Stack gap="lg">
          <Group justify="space-between">
            <div>
              <Title order={2}>Dashboard</Title>
              <Text c="dimmed" size="sm">
                Welcome back, {user?.name}!
              </Text>
            </div>
            <Button
              variant="subtle"
              color="red"
              leftSection={<IconLogout size={16} />}
              onClick={handleLogout}
            >
              Logout
            </Button>
          </Group>

          <Paper withBorder p="md" radius="md">
            <Stack gap="md">
              <Title order={3}>Quick Actions</Title>
              
              <Button
                leftSection={<IconFolderOpen size={16} />}
                onClick={() => navigate('/projects')}
                size="lg"
              >
                View Projects
              </Button>

              <Text size="sm" c="dimmed">
                Manage your projects, create new ones, and track your progress.
              </Text>
            </Stack>
          </Paper>

          <Paper withBorder p="md" radius="md" bg="gray.0">
            <Stack gap="xs">
              <Title order={4}>Account Information</Title>
              <Text size="sm">
                <strong>Email:</strong> {user?.email}
              </Text>
              <Text size="sm">
                <strong>User ID:</strong> {user?.id}
              </Text>
            </Stack>
          </Paper>
        </Stack>
      </Paper>
    </Container>
  );
}

