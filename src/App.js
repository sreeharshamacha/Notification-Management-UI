import React, { useState } from 'react';
import { AppShell, Burger, Group, NavLink, Title, Text, Container } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconAppWindow, IconTemplate, IconNotification } from '@tabler/icons-react';
import ApplicationOnboarding from './pages/ApplicationOnboarding';
import NotificationTemplate from './pages/NotificationTemplate';
import AuditLogs from './pages/AuditLogs';
import MasterData from './pages/MasterData';
import { IconHistory, IconDatabase } from '@tabler/icons-react';

const App = () => {
    const [mobileOpened, { toggle: toggleMobile }] = useDisclosure();
    const [desktopOpened, { toggle: toggleDesktop }] = useDisclosure(true);
    const [activeTab, setActiveTab] = useState('onboarding');

    const renderContent = () => {
        switch (activeTab) {
            case 'onboarding': return <ApplicationOnboarding />;
            case 'templates': return <NotificationTemplate />;
            case 'master-data': return <MasterData />;
            case 'audits': return <AuditLogs />;
            default: return <ApplicationOnboarding />;
        }
    };

    return (
        <AppShell
            header={{ height: 60 }}
            navbar={{
                width: 300,
                breakpoint: 'sm',
                collapsed: { mobile: !mobileOpened, desktop: !desktopOpened },
            }}
            padding="md"
        >
            <AppShell.Header bg="gray.1">
                <Group h="100%" px="md">
                    <Burger opened={mobileOpened} onClick={toggleMobile} hiddenFrom="sm" size="sm" />
                    <Burger opened={desktopOpened} onClick={toggleDesktop} visibleFrom="sm" size="sm" />
                    <IconNotification size={30} color="red" />
                    <Title order={3} styles={{ root: { color: 'var(--mantine-color-red-filled)' } }}>
                        NOTIFY MGMT
                    </Title>
                </Group>
            </AppShell.Header>

            <AppShell.Navbar p="md" bg="gray.0">
                <Text size="xs" fw={700} c="dimmed" mb="xs" style={{ textTransform: 'uppercase' }}>
                    Management
                </Text>
                <NavLink
                    label="App Onboarding"
                    leftSection={<IconAppWindow size={16} />}
                    active={activeTab === 'onboarding'}
                    onClick={() => setActiveTab('onboarding')}
                    variant="filled"
                    radius="md"
                />
                <NavLink
                    label="Notification Templates"
                    leftSection={<IconTemplate size={16} />}
                    active={activeTab === 'templates'}
                    onClick={() => setActiveTab('templates')}
                    variant="filled"
                    radius="md"
                    mt="xs"
                />
                <NavLink
                    label="Master Data Master"
                    leftSection={<IconDatabase size={16} />}
                    active={activeTab === 'master-data'}
                    onClick={() => setActiveTab('master-data')}
                    variant="filled"
                    radius="md"
                    mt="xs"
                />

                <Text size="xs" fw={700} c="dimmed" mb="xs" mt="xl" style={{ textTransform: 'uppercase' }}>
                    Monitoring
                </Text>
                <NavLink
                    label="Audit Logs"
                    leftSection={<IconHistory size={16} />}
                    active={activeTab === 'audits'}
                    onClick={() => setActiveTab('audits')}
                    variant="filled"
                    radius="md"
                />
            </AppShell.Navbar>

            <AppShell.Main bg="white">
                <Container size="xl" py="lg">
                    {renderContent()}
                </Container>
            </AppShell.Main>
        </AppShell>
    );
};

export default App;
