import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Stack,
  Paper,
  Group,
  Loader,
  Alert,
  Divider,
  Badge,
  Grid,
  Progress,
  Tabs,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconAlertCircle,
  IconEdit,
  IconChecklist,
  IconChartBar,
  IconSettings,
} from '@tabler/icons-react';
import { api } from '../api/client';
import type { Project, Task } from '../types/api';
import { TaskList } from '../components/TaskList';
import { ProjectForm } from '../components/ProjectForm';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [error, setError] = useState('');
  const [editFormOpened, setEditFormOpened] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadProject(id);
      loadTasks(id);
    }
  }, [id]);

  const loadProject = async (projectId: string) => {
    try {
      setLoading(true);
      const response = await api.getProject(projectId);
      setProject(response.project);
    } catch (err) {
      setError('Failed to load project');
      console.error('Error loading project:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async (projectId: string) => {
    try {
      setTasksLoading(true);
      const response = await api.getTasks(projectId);
      setTasks(response.tasks);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setTasksLoading(false);
    }
  };

  const handleUpdateProject = async (data: any) => {
    if (!id) return;

    try {
      await api.updateProject(id, data);
      await loadProject(id);
      setEditFormOpened(false);
    } catch (err) {
      console.error('Failed to update project:', err);
      throw err;
    }
  };

  const handleTaskUpdate = async (taskId: string, updates: Partial<Task>) => {
    if (!id) return;

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'X-User-Id': localStorage.getItem('userId') || '',
        },
        body: JSON.stringify(updates),
      });
      await loadTasks(id);
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const handleTaskDelete = async (taskId: string) => {
    if (!id) return;

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'X-User-Id': localStorage.getItem('userId') || '',
        },
      });
      await loadTasks(id);
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleTaskCreate = async (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!id) return;

    try {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'X-User-Id': localStorage.getItem('userId') || '',
        },
        body: JSON.stringify(task),
      });
      await loadTasks(id);
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'blue';
      case 'completed':
        return 'green';
      case 'on-hold':
        return 'yellow';
      case 'archived':
        return 'gray';
      default:
        return 'blue';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'red';
      case 'high':
        return 'orange';
      case 'medium':
        return 'yellow';
      case 'low':
        return 'gray';
      default:
        return 'gray';
    }
  };

  if (loading) {
    return (
      <Container size="lg" py="xl">
        <Paper withBorder p="xl" radius="md">
          <Group justify="center">
            <Loader />
            <Text>Loading project...</Text>
          </Group>
        </Paper>
      </Container>
    );
  }

  if (error || !project) {
    return (
      <Container size="lg" py="xl">
        <Alert icon={<IconAlertCircle size={16} />} color="red" mb="md">
          {error || 'Project not found'}
        </Alert>
        <Button
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => navigate('/projects')}
        >
          Back to Projects
        </Button>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between">
          <Button
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => navigate('/projects')}
          >
            Back to Projects
          </Button>
          <Group>
            <Button
              leftSection={<IconEdit size={16} />}
              onClick={() => setEditFormOpened(true)}
              variant="light"
            >
              Edit Project
            </Button>
          </Group>
        </Group>

        {/* Project Header */}
        <Paper withBorder shadow="sm" p="xl" radius="md">
          <Stack gap="md">
            <Group justify="space-between" align="flex-start">
              <div>
                <Group gap="xs" mb="xs">
                  <Title order={1}>{project.name}</Title>
                  <Badge color={getStatusColor(project.status)} size="lg">
                    {project.status}
                  </Badge>
                  <Badge color={getPriorityColor(project.priority)} size="lg" variant="outline">
                    {project.priority}
                  </Badge>
                </Group>
                <Text c="dimmed" size="sm">
                  {project.description}
                </Text>
              </div>
            </Group>

            {project.tags && project.tags.length > 0 && (
              <Group gap="xs">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="dot" size="sm">
                    {tag}
                  </Badge>
                ))}
              </Group>
            )}

            {project.progress !== undefined && (
              <div>
                <Group justify="space-between" mb={4}>
                  <Text size="sm" fw={600}>Project Progress</Text>
                  <Text size="sm" fw={700}>{project.progress}%</Text>
                </Group>
                <Progress value={project.progress} size="lg" />
              </div>
            )}
          </Stack>
        </Paper>

        {/* Project Details & Tasks */}
        <Tabs defaultValue="tasks">
          <Tabs.List>
            <Tabs.Tab value="tasks" leftSection={<IconChecklist size={16} />}>
              Tasks
            </Tabs.Tab>
            <Tabs.Tab value="analytics" leftSection={<IconChartBar size={16} />}>
              Analytics
            </Tabs.Tab>
            <Tabs.Tab value="details" leftSection={<IconSettings size={16} />}>
              Details
            </Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="tasks" pt="lg">
            <TaskList
              projectId={id!}
              tasks={tasks}
              onTaskUpdate={handleTaskUpdate}
              onTaskDelete={handleTaskDelete}
              onTaskCreate={handleTaskCreate}
            />
          </Tabs.Panel>

          <Tabs.Panel value="analytics" pt="lg">
            <Grid>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="lg" radius="md">
                  <Title order={4} mb="md">Task Statistics</Title>
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Text size="sm">Total Tasks</Text>
                      <Text size="sm" fw={700}>{tasks.length}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm">Completed</Text>
                      <Text size="sm" fw={700} c="green">
                        {tasks.filter(t => t.status === 'done').length}
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm">In Progress</Text>
                      <Text size="sm" fw={700} c="blue">
                        {tasks.filter(t => t.status === 'in-progress').length}
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Text size="sm">To Do</Text>
                      <Text size="sm" fw={700} c="gray">
                        {tasks.filter(t => t.status === 'todo').length}
                      </Text>
                    </Group>
                    <Divider />
                    <Group justify="space-between">
                      <Text size="sm" fw={600}>Completion Rate</Text>
                      <Text size="sm" fw={700}>
                        {tasks.length > 0
                          ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100)
                          : 0}%
                      </Text>
                    </Group>
                  </Stack>
                </Paper>
              </Grid.Col>

              <Grid.Col span={{ base: 12, md: 6 }}>
                <Paper withBorder p="lg" radius="md">
                  <Title order={4} mb="md">Priority Distribution</Title>
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Badge color="red">Urgent</Badge>
                      <Text size="sm" fw={700}>
                        {tasks.filter(t => t.priority === 'urgent').length}
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Badge color="orange">High</Badge>
                      <Text size="sm" fw={700}>
                        {tasks.filter(t => t.priority === 'high').length}
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Badge color="yellow">Medium</Badge>
                      <Text size="sm" fw={700}>
                        {tasks.filter(t => t.priority === 'medium').length}
                      </Text>
                    </Group>
                    <Group justify="space-between">
                      <Badge color="gray">Low</Badge>
                      <Text size="sm" fw={700}>
                        {tasks.filter(t => t.priority === 'low').length}
                      </Text>
                    </Group>
                  </Stack>
                </Paper>
              </Grid.Col>
            </Grid>
          </Tabs.Panel>

          <Tabs.Panel value="details" pt="lg">
            <Paper withBorder p="lg" radius="md">
              <Stack gap="lg">
                <div>
                  <Title order={4} mb="xs">Description</Title>
                  <Text>{project.description}</Text>
                </div>

                <Divider />

                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                    <Paper withBorder p="md" radius="md">
                      <Text size="xs" c="dimmed" mb="xs">Created</Text>
                      <Text size="sm" fw={500}>{formatDate(project.createdAt)}</Text>
                    </Paper>
                  </Grid.Col>

                  <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                    <Paper withBorder p="md" radius="md">
                      <Text size="xs" c="dimmed" mb="xs">Last Updated</Text>
                      <Text size="sm" fw={500}>{formatDate(project.updatedAt)}</Text>
                    </Paper>
                  </Grid.Col>

                  {project.dueDate && (
                    <Grid.Col span={{ base: 12, sm: 6, md: 4 }}>
                      <Paper withBorder p="md" radius="md">
                        <Text size="xs" c="dimmed" mb="xs">Due Date</Text>
                        <Text size="sm" fw={500}>{formatDate(project.dueDate)}</Text>
                      </Paper>
                    </Grid.Col>
                  )}
                </Grid>

                <Divider />

                <div>
                  <Title order={4} mb="xs">Project ID</Title>
                  <Text size="sm" c="dimmed" ff="monospace">{project.id}</Text>
                </div>

                {project.teamMembers && project.teamMembers.length > 0 && (
                  <>
                    <Divider />
                    <div>
                      <Title order={4} mb="xs">Team Members</Title>
                      <Text size="sm" c="dimmed">{project.teamMembers.length} member(s)</Text>
                    </div>
                  </>
                )}
              </Stack>
            </Paper>
          </Tabs.Panel>
        </Tabs>
      </Stack>

      <ProjectForm
        opened={editFormOpened}
        onClose={() => setEditFormOpened(false)}
        onSubmit={handleUpdateProject}
        project={project}
        mode="edit"
      />
    </Container>
  );
}

