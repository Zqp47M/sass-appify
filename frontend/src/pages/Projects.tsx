import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Stack,
  Paper,
  Group,
  Card,
  Badge,
  Loader,
  Alert,
  ActionIcon,
  Menu,
  TextInput,
  Select,
  Progress,
} from '@mantine/core';
import {
  IconArrowLeft,
  IconAlertCircle,
  IconFolder,
  IconPlus,
  IconDots,
  IconEdit,
  IconTrash,
  IconSearch,
  IconFilter,
} from '@tabler/icons-react';
import { api } from '../api/client';
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../types/api';
import { ProjectForm } from '../components/ProjectForm';

export function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<string | null>(null);
  const [formOpened, setFormOpened] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const navigate = useNavigate();

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    filterProjects();
  }, [projects, searchQuery, statusFilter, priorityFilter]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await api.getProjects();
      setProjects(response.projects);
    } catch (err) {
      setError('Failed to load projects');
      console.error('Error loading projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterProjects = () => {
    let filtered = [...projects];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.tags?.some((tag) => tag.toLowerCase().includes(query))
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    if (priorityFilter) {
      filtered = filtered.filter((p) => p.priority === priorityFilter);
    }

    setFilteredProjects(filtered);
  };

  const handleCreateProject = async (data: CreateProjectRequest) => {
    try {
      await api.createProject(data);
      await loadProjects();
      setFormOpened(false);
    } catch (err) {
      console.error('Failed to create project:', err);
      throw err;
    }
  };

  const handleUpdateProject = async (data: UpdateProjectRequest) => {
    if (!editingProject) return;

    try {
      await api.updateProject(editingProject.id, data);
      await loadProjects();
      setFormOpened(false);
      setEditingProject(undefined);
    } catch (err) {
      console.error('Failed to update project:', err);
      throw err;
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      await api.deleteProject(projectId);
      await loadProjects();
    } catch (err) {
      console.error('Failed to delete project:', err);
      setError('Failed to delete project');
    }
  };

  const openEditForm = (project: Project) => {
    setEditingProject(project);
    setFormOpened(true);
  };

  const openCreateForm = () => {
    setEditingProject(undefined);
    setFormOpened(true);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        {/* Header */}
        <Group justify="space-between">
          <div>
            <Title order={1}>Projects</Title>
            <Text c="dimmed" size="sm">
              Manage and view all your projects ({filteredProjects.length} of {projects.length})
            </Text>
          </div>
          <Group>
            <Button
              leftSection={<IconPlus size={16} />}
              onClick={openCreateForm}
            >
              New Project
            </Button>
            <Button
              variant="subtle"
              leftSection={<IconArrowLeft size={16} />}
              onClick={() => navigate('/dashboard')}
            >
              Dashboard
            </Button>
          </Group>
        </Group>

        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red" onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Paper withBorder p="md" radius="md">
          <Group grow>
            <TextInput
              placeholder="Search projects..."
              leftSection={<IconSearch size={16} />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Select
              placeholder="Filter by status"
              leftSection={<IconFilter size={16} />}
              clearable
              value={statusFilter}
              onChange={setStatusFilter}
              data={[
                { value: 'active', label: 'Active' },
                { value: 'on-hold', label: 'On Hold' },
                { value: 'completed', label: 'Completed' },
                { value: 'archived', label: 'Archived' },
              ]}
            />
            <Select
              placeholder="Filter by priority"
              leftSection={<IconFilter size={16} />}
              clearable
              value={priorityFilter}
              onChange={setPriorityFilter}
              data={[
                { value: 'urgent', label: 'Urgent' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
            />
          </Group>
        </Paper>

        {loading ? (
          <Paper withBorder p="xl" radius="md">
            <Group justify="center">
              <Loader />
              <Text>Loading projects...</Text>
            </Group>
          </Paper>
        ) : filteredProjects.length === 0 ? (
          <Paper withBorder p="xl" radius="md">
            <Text ta="center" c="dimmed">
              {projects.length === 0 ? 'No projects yet. Create your first project!' : 'No projects match your filters.'}
            </Text>
          </Paper>
        ) : (
          <Stack gap="md">
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                shadow="sm"
                padding="lg"
                radius="md"
                withBorder
              >
                <Group justify="space-between" mb="xs" align="flex-start">
                  <Group
                    style={{ flex: 1, cursor: 'pointer' }}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    <IconFolder size={24} />
                    <div>
                      <Title order={4}>{project.name}</Title>
                      <Text size="sm" c="dimmed" mt={4}>
                        {project.description}
                      </Text>
                    </div>
                  </Group>

                  <Menu shadow="md" width={200}>
                    <Menu.Target>
                      <ActionIcon variant="subtle" onClick={(e) => e.stopPropagation()}>
                        <IconDots size={16} />
                      </ActionIcon>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item
                        leftSection={<IconEdit size={14} />}
                        onClick={() => openEditForm(project)}
                      >
                        Edit
                      </Menu.Item>
                      <Menu.Item
                        leftSection={<IconTrash size={14} />}
                        color="red"
                        onClick={() => handleDeleteProject(project.id)}
                      >
                        Delete
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Group>

                <Group gap="xs" mb="md">
                  <Badge color={getStatusColor(project.status)} variant="light">
                    {project.status}
                  </Badge>
                  <Badge color={getPriorityColor(project.priority)} variant="outline">
                    {project.priority}
                  </Badge>
                  {project.tags?.map((tag) => (
                    <Badge key={tag} variant="dot" size="sm">
                      {tag}
                    </Badge>
                  ))}
                </Group>

                {project.progress !== undefined && (
                  <div>
                    <Group justify="space-between" mb={4}>
                      <Text size="xs" c="dimmed">Progress</Text>
                      <Text size="xs" fw={600}>{project.progress}%</Text>
                    </Group>
                    <Progress value={project.progress} size="sm" />
                  </div>
                )}

                <Group gap="xl" mt="md">
                  <Text size="xs" c="dimmed">
                    Created: {formatDate(project.createdAt)}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Updated: {formatDate(project.updatedAt)}
                  </Text>
                  {project.dueDate && (
                    <Text size="xs" c="dimmed">
                      Due: {formatDate(project.dueDate)}
                    </Text>
                  )}
                </Group>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>

      <ProjectForm
        opened={formOpened}
        onClose={() => {
          setFormOpened(false);
          setEditingProject(undefined);
        }}
        onSubmit={editingProject ? handleUpdateProject : handleCreateProject}
        project={editingProject}
        mode={editingProject ? 'edit' : 'create'}
      />
    </Container>
  );
}

