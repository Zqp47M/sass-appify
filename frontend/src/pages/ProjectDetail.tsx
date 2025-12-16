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
} from '@mantine/core';
import { IconArrowLeft, IconAlertCircle, IconEdit } from '@tabler/icons-react';
import { api } from '../api/client';
import type { Project } from '../types/api';

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      loadProject(id);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
    <Container size="lg" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <Button
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
            onClick={() => navigate('/projects')}
          >
            Back to Projects
          </Button>
          <Badge color="blue" size="lg">
            Active
          </Badge>
        </Group>

        <Paper withBorder shadow="sm" p="xl" radius="md">
          <Stack gap="lg">
            <div>
              <Title order={1}>{project.name}</Title>
              <Text c="dimmed" size="sm" mt="xs">
                Project ID: {project.id}
              </Text>
            </div>

            <Divider />

            <div>
              <Title order={4} mb="xs">
                Description
              </Title>
              <Text>{project.description}</Text>
            </div>

            <Divider />

            <Group grow>
              <Paper withBorder p="md" radius="md">
                <Text size="xs" c="dimmed" mb="xs">
                  Created
                </Text>
                <Text size="sm" fw={500}>
                  {formatDate(project.createdAt)}
                </Text>
              </Paper>

              <Paper withBorder p="md" radius="md">
                <Text size="xs" c="dimmed" mb="xs">
                  Last Updated
                </Text>
                <Text size="sm" fw={500}>
                  {formatDate(project.updatedAt)}
                </Text>
              </Paper>
            </Group>

            <Divider />

            <Paper withBorder p="xl" radius="md" bg="gray.0">
              <Stack align="center" gap="md">
                <IconEdit size={48} stroke={1.5} color="gray" />
                <Title order={3} c="dimmed">
                  Editor Placeholder
                </Title>
                <Text c="dimmed" ta="center">
                  This is where the project editor would be implemented.
                  <br />
                  For now, this is just a placeholder.
                </Text>
              </Stack>
            </Paper>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}

