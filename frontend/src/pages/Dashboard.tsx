import { useEffect, useState } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Stack,
  Paper,
  Group,
  Grid,
  RingProgress,
  SimpleGrid,
  Badge,
  Loader,
  Alert,
  Progress
} from '@mantine/core';
import {
  IconLogout,
  IconFolderOpen,
  IconChecklist,
  IconTrendingUp,
  IconAlertCircle,
  IconClock,
  IconChartBar
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface DashboardStats {
  projects: {
    total: number;
    byStatus: Record<string, number>;
    byPriority: Record<string, number>;
    averageProgress: number;
  };
  tasks: {
    total: number;
    completed: number;
    inProgress: number;
    todo: number;
    overdue: number;
    upcoming: number;
    completionRate: number;
  };
  recentActivity: {
    lastProjectUpdate: string | null;
  };
}

export function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'X-User-Id': localStorage.getItem('userId') || '',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
      setError('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Title order={1}>Dashboard</Title>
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

        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}

        {loading ? (
          <Paper withBorder p="xl" radius="md">
            <Group justify="center">
              <Loader />
              <Text>Loading dashboard...</Text>
            </Group>
          </Paper>
        ) : stats ? (
          <>
            {/* Stats Grid */}
            <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
              <Paper withBorder p="md" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Total Projects
                    </Text>
                    <Text size="xl" fw={700} mt="xs">
                      {stats.projects.total}
                    </Text>
                  </div>
                  <IconFolderOpen size={32} stroke={1.5} color="blue" />
                </Group>
                <Text size="xs" c="dimmed" mt="md">
                  Active: {stats.projects.byStatus.active || 0}
                </Text>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Total Tasks
                    </Text>
                    <Text size="xl" fw={700} mt="xs">
                      {stats.tasks.total}
                    </Text>
                  </div>
                  <IconChecklist size={32} stroke={1.5} color="green" />
                </Group>
                <Text size="xs" c="dimmed" mt="md">
                  Completed: {stats.tasks.completed}
                </Text>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Completion Rate
                    </Text>
                    <Text size="xl" fw={700} mt="xs">
                      {stats.tasks.completionRate}%
                    </Text>
                  </div>
                  <IconTrendingUp size={32} stroke={1.5} color="teal" />
                </Group>
                <Progress value={stats.tasks.completionRate} mt="md" size="sm" />
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Group justify="space-between">
                  <div>
                    <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                      Overdue Tasks
                    </Text>
                    <Text size="xl" fw={700} mt="xs" c={stats.tasks.overdue > 0 ? 'red' : 'gray'}>
                      {stats.tasks.overdue}
                    </Text>
                  </div>
                  <IconClock size={32} stroke={1.5} color={stats.tasks.overdue > 0 ? 'red' : 'gray'} />
                </Group>
                <Text size="xs" c="dimmed" mt="md">
                  Upcoming: {stats.tasks.upcoming}
                </Text>
              </Paper>
            </SimpleGrid>

            {/* Progress Overview */}
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="lg" radius="md">
                  <Title order={3} mb="md">Project Progress</Title>
                  <Group justify="center" mt="xl">
                    <RingProgress
                      size={200}
                      thickness={20}
                      sections={[
                        { value: stats.projects.averageProgress, color: 'blue' },
                      ]}
                      label={
                        <div style={{ textAlign: 'center' }}>
                          <Text size="xl" fw={700}>
                            {Math.round(stats.projects.averageProgress)}%
                          </Text>
                          <Text size="xs" c="dimmed">
                            Average Progress
                          </Text>
                        </div>
                      }
                    />
                  </Group>
                </Paper>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="lg" radius="md">
                  <Title order={3} mb="md">Task Status</Title>
                  <Stack gap="md" mt="xl">
                    <Group justify="space-between">
                      <Group gap="xs">
                        <Badge color="gray">To Do</Badge>
                        <Text size="sm">{stats.tasks.todo} tasks</Text>
                      </Group>
                      <Text size="sm" fw={700}>{stats.tasks.total > 0 ? Math.round((stats.tasks.todo / stats.tasks.total) * 100) : 0}%</Text>
                    </Group>
                    <Group justify="space-between">
                      <Group gap="xs">
                        <Badge color="blue">In Progress</Badge>
                        <Text size="sm">{stats.tasks.inProgress} tasks</Text>
                      </Group>
                      <Text size="sm" fw={700}>{stats.tasks.total > 0 ? Math.round((stats.tasks.inProgress / stats.tasks.total) * 100) : 0}%</Text>
                    </Group>
                    <Group justify="space-between">
                      <Group gap="xs">
                        <Badge color="green">Done</Badge>
                        <Text size="sm">{stats.tasks.completed} tasks</Text>
                      </Group>
                      <Text size="sm" fw={700}>{stats.tasks.completionRate}%</Text>
                    </Group>
                  </Stack>
                </Paper>
              </Grid.Col>
            </Grid>

            {/* Quick Actions */}
            <Paper withBorder p="lg" radius="md">
              <Title order={3} mb="md">Quick Actions</Title>
              <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
                <Button
                  leftSection={<IconFolderOpen size={18} />}
                  onClick={() => navigate('/projects')}
                  size="lg"
                  variant="light"
                >
                  View All Projects
                </Button>
                <Button
                  leftSection={<IconChecklist size={18} />}
                  onClick={() => navigate('/projects')}
                  size="lg"
                  variant="light"
                  color="green"
                >
                  Manage Tasks
                </Button>
                <Button
                  leftSection={<IconChartBar size={18} />}
                  onClick={() => navigate('/projects')}
                  size="lg"
                  variant="light"
                  color="teal"
                >
                  View Analytics
                </Button>
              </SimpleGrid>
            </Paper>

            {/* Account Info */}
            <Paper withBorder p="md" radius="md" bg="gray.0">
              <Stack gap="xs">
                <Title order={4}>Account Information</Title>
                <Group gap="xl">
                  <Text size="sm">
                    <strong>Email:</strong> {user?.email}
                  </Text>
                  <Text size="sm">
                    <strong>Role:</strong> {user?.role || 'User'}
                  </Text>
                  {stats.recentActivity.lastProjectUpdate && (
                    <Text size="sm">
                      <strong>Last Activity:</strong> {new Date(stats.recentActivity.lastProjectUpdate).toLocaleDateString()}
                    </Text>
                  )}
                </Group>
              </Stack>
            </Paper>
          </>
        ) : null}
      </Stack>
    </Container>
  );
}

