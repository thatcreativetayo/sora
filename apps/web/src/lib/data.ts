// Sample data only. Replace with API responses once the endpoints exist.
export const calls = [
  ['Amaka Obi', 'Front desk', 'Booking requested', '3m 12s', 'Today, 09:41'],
  ['+234 803 000 0142', 'Front desk', 'Escalated', '5m 03s', 'Today, 08:17'],
  ['Daniel Musa', 'After hours', 'Lead captured', '2m 26s', 'Yesterday, 22:05'],
  ['+234 706 000 0931', 'After hours', 'Unresolved', '1m 08s', 'Yesterday, 21:30'],
];

export type Section = { title: string; columns: string[]; rows: string[][]; empty: string };

export const sections: Record<string, Section> = {
  agents: {
    title: 'Agents',
    columns: ['Name', 'Purpose', 'Status'],
    rows: [
      ['Front desk', 'Enquiries and booking requests', 'Published'],
      ['After hours', 'Lead capture', 'Draft'],
    ],
    empty: 'Create an agent to start answering calls.',
  },
  calls: {
    title: 'Calls',
    columns: ['Caller', 'Agent', 'Outcome', 'Duration', 'Time'],
    rows: calls,
    empty: 'Calls appear here after your number receives one.',
  },
  knowledge: {
    title: 'Knowledge',
    columns: ['Source', 'Type', 'Status'],
    rows: [
      ['Room rates', 'PDF', 'Indexed'],
      ['Cancellation policy', 'DOCX', 'Indexed'],
      ['Common questions', 'FAQ', 'Processing'],
    ],
    empty: 'Add FAQs or documents so agents can answer accurately.',
  },
  customers: {
    title: 'Customers',
    columns: ['Name', 'Last request', 'Follow-up'],
    rows: [
      ['Amaka Obi', 'Room for two, unconfirmed', 'Needed'],
      ['Daniel Musa', 'Group rate enquiry', 'Needed'],
    ],
    empty: 'Customers appear when an agent captures their details.',
  },
  'phone-numbers': {
    title: 'Phone numbers',
    columns: ['Number', 'Agent', 'Status'],
    rows: [],
    empty: 'No numbers connected. Twilio connection is not built yet.',
  },
  settings: {
    title: 'Settings',
    columns: ['Role', 'Access'],
    rows: [
      ['Owner', 'Full workspace control'],
      ['Admin', 'Agents, knowledge and operations'],
      ['Operator', 'Calls, leads and follow-ups'],
    ],
    empty: '',
  },
};
