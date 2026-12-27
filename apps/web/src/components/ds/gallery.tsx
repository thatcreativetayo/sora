import {
  Alert,
  AudioPlayer,
  Avatars,
  BarChart,
  BusinessHours,
  Handoff,
  Metrics,
  PhoneNumber,
  RequestSummary,
  VoicePreview,
} from './extras';
import { Choice, Combobox, Pagination, Select, Tabs, Textarea } from './forms';
import { Tooltip } from './overlays';
import { TextField } from './core';
import { Timeline } from './timeline';

export function Gallery() {
  return (
    <Tabs
      tabs={[
        {
          name: 'Controls',
          content: (
            <div className="grid max-w-xl gap-4">
              <Select label="Language" options={['English']} />
              <Combobox label="Escalate to" options={['Front desk', 'Manager']} />
              <Textarea label="Instructions" />
              <TextField label="Date" type="date" />
              <TextField label="Search calls" type="search" />
              <Choice label="Send SMS follow-up" />
              <Choice label="Friendly" type="radio" name="tone" defaultChecked />
              <Choice label="Formal" type="radio" name="tone" />
              <div>
                <Tooltip text="Places a test call. Not connected yet.">About testing</Tooltip>
              </div>
              <Pagination total={60} />
              <Avatars names={['Sample Owner', 'Sample Operator']} />
              <Alert title="Not published">Save a draft before testing.</Alert>
            </div>
          ),
        },
        {
          name: 'Voice and calls',
          content: (
            <div className="grid max-w-xl gap-6">
              <VoicePreview />
              <AudioPlayer label="Call recording" />
              <PhoneNumber number="+234 800 000 0000" connected={false} />
              <Handoff to="Front desk" />
              <RequestSummary
                name="Sample caller"
                request="Room for two on Friday"
                kind="Booking request"
              />
              <BusinessHours />
            </div>
          ),
        },
        {
          name: 'Data',
          content: (
            <div className="grid max-w-xl gap-8">
              <Timeline
                events={[
                  { time: '09:41', title: 'Call answered' },
                  { time: '09:43', title: 'Booking request recorded' },
                ]}
              />
              <Metrics
                items={[
                  ['Calls', '4'],
                  ['Leads', '1'],
                  ['Escalated', '1'],
                ]}
              />
              <BarChart
                title="How many sample calls came in each day?"
                data={[
                  ['Mon', 3],
                  ['Tue', 5],
                  ['Wed', 2],
                ]}
              />
            </div>
          ),
        },
      ]}
    />
  );
}
