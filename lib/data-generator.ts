import { Contact, Task } from '@/types';

// Generate mock contacts
export function generateContacts(count: number): Contact[] {
  const firstNames = [
    'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
    'William', 'Barbara', 'David', 'Elizabeth', 'Richard', 'Susan', 'Joseph', 'Jessica',
    'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
    'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
    'Steven', 'Kimberly', 'Paul', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
    'Kenneth', 'Dorothy', 'Kevin', 'Carol', 'Brian', 'Amanda', 'George', 'Melissa',
    'Edward', 'Deborah', 'Ronald', 'Stephanie', 'Timothy', 'Rebecca', 'Jason', 'Sharon',
    'Jeffrey', 'Laura', 'Ryan', 'Cynthia', 'Jacob', 'Kathleen', 'Gary', 'Amy',
  ];

  const lastNames = [
    'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
    'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
    'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
    'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
    'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
    'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell',
    'Carter', 'Roberts', 'Gomez', 'Phillips', 'Evans', 'Turner', 'Diaz', 'Parker',
    'Cruz', 'Edwards', 'Collins', 'Reyes', 'Stewart', 'Morris', 'Morales', 'Murphy',
  ];

  const companies = [
    'Tech Solutions Inc', 'Global Enterprises', 'Innovation Labs', 'Digital Dynamics',
    'Alpha Corporation', 'Beta Systems', 'Gamma Industries', 'Delta Technologies',
    'Epsilon Group', 'Zeta Ventures', 'Omega Solutions', 'Apex Innovations',
    'Bright Future LLC', 'Crystal Clear Corp', 'Dynamic Force', 'Elite Services',
    'Future Tech', 'Global Networks', 'Horizon Group', 'Insight Analytics',
  ];

  const jobTitles = [
    'Software Engineer', 'Product Manager', 'Sales Director', 'Marketing Manager',
    'Data Analyst', 'UX Designer', 'DevOps Engineer', 'Account Executive',
    'Business Analyst', 'Project Manager', 'Senior Developer', 'HR Manager',
    'Financial Analyst', 'Operations Manager', 'Quality Assurance', 'System Administrator',
  ];

  const cities = [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
    'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
    'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis', 'Seattle',
    'Denver', 'Boston', 'Portland', 'Miami', 'Atlanta', 'Detroit',
  ];

  const states = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
  ];

  const contacts: Contact[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
    const phone = `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 9000 + 1000)}`;
    const company = companies[Math.floor(Math.random() * companies.length)];
    const jobTitle = jobTitles[Math.floor(Math.random() * jobTitles.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const state = states[Math.floor(Math.random() * states.length)];
    const zipCode = String(Math.floor(Math.random() * 90000 + 10000));
    const address = `${Math.floor(Math.random() * 9999 + 1)} ${['Main', 'Oak', 'Maple', 'Cedar', 'Pine'][Math.floor(Math.random() * 5)]} St`;

    const createdAt = new Date(now.getTime() - Math.random() * 365 * 24 * 60 * 60 * 1000);

    contacts.push({
      id: `contact-${i + 1}`,
      firstName,
      lastName,
      email,
      phone,
      company,
      jobTitle,
      address,
      city,
      state,
      zipCode,
      country: 'USA',
      createdAt: createdAt.toISOString(),
    });
  }

  return contacts;
}

// Generate mock tasks for contacts
export function generateTasks(contacts: Contact[], tasksPerContact: number = 2): Task[] {
  const taskTitles = [
    'Follow up on proposal',
    'Schedule meeting',
    'Send contract',
    'Review documentation',
    'Call to discuss requirements',
    'Prepare presentation',
    'Update project status',
    'Send invoice',
    'Review feedback',
    'Conduct training session',
  ];

  const taskDescriptions = [
    'Need to follow up on the proposal sent last week',
    'Schedule a meeting to discuss the project timeline',
    'Send the signed contract for review',
    'Review the technical documentation',
    'Call to discuss specific requirements and concerns',
    'Prepare a detailed presentation for stakeholders',
    'Update the current status of the project',
    'Send the invoice for completed work',
    'Review and incorporate client feedback',
    'Conduct a training session for the new system',
  ];

  const priorities: Array<'low' | 'medium' | 'high'> = ['low', 'medium', 'high'];
  const tasks: Task[] = [];
  const now = new Date();

  contacts.forEach((contact, index) => {
    const numTasks = Math.floor(Math.random() * tasksPerContact) + 1;
    for (let i = 0; i < numTasks; i++) {
      const titleIndex = Math.floor(Math.random() * taskTitles.length);
      const dueDate = new Date(now.getTime() + Math.random() * 30 * 24 * 60 * 60 * 1000);
      const createdAt = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000);

      tasks.push({
        id: `task-${index}-${i}`,
        contactId: contact.id,
        title: taskTitles[titleIndex],
        description: taskDescriptions[titleIndex],
        completed: Math.random() > 0.7,
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        dueDate: dueDate.toISOString(),
        createdAt: createdAt.toISOString(),
        updatedAt: createdAt.toISOString(),
      });
    }
  });

  return tasks;
}
