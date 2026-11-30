import { addDays, subDays, subHours } from 'date-fns';

export type MeetingStatus = 'completed' | 'processing' | 'failed';

// Fixed-seed random numbers so every page load shows the same meetings
function seededRandom(seed: number) {
  let t = seed;
  return () => {
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const generateMockMeetings = () => {
  const random = seededRandom(20261130);
  const baseMeetings = [
    { projectTitle: 'Weekly Meeting', meetingTitle: 'Product Design Weekly Sync', participants: ['Sarah', 'Mike', 'Jessica'], duration: '45 min', owner: 'Sarah Chen', summary: 'The team reviewed the latest design iterations for the mobile app and agreed to prioritize the onboarding flow. Jessica will prepare updated mockups while Mike aligns the components with the design system.' },
    { projectTitle: 'Minutex Product', meetingTitle: 'Q4 Marketing Strategy', participants: ['David', 'Sarah', 'Alex', 'Tom'], duration: '1h 15m', owner: 'David Park', summary: 'David walked through the Q4 campaign roadmap focusing on paid social and email nurture. The group decided to reallocate budget toward retargeting and set a mid-quarter checkpoint to review conversion metrics.' },
    { projectTitle: 'Lulladream Product', meetingTitle: 'Client Discovery Call - TechCorp', participants: ['David', 'Lisa'], duration: '30 min', owner: 'Lisa Wong', summary: 'Discovery call with TechCorp to understand their reporting needs. They emphasized mobile access as a dealbreaker for renewal, so the team will draft a tailored proposal by end of week.' },
    { projectTitle: 'Weekly Meeting', meetingTitle: 'Engineering Standup', participants: ['Mike', 'Tom', 'Alex', 'Sarah', 'John'], duration: '15 min', owner: 'Mike Ross', summary: 'Quick standup covering sprint blockers. The auth refactor is on track, and Tom flagged a flaky test in the payments module that Alex will investigate today.' },
    { projectTitle: 'Minutex Product', meetingTitle: 'UX Research Review', participants: ['Jessica', 'Sarah'], duration: '1h', owner: 'Jessica Lee', summary: 'Reviewed usability testing results from the last round. Users struggled with the settings navigation, prompting a proposal to consolidate menus and add clearer labels.' },
    { projectTitle: 'Lulladream Product', meetingTitle: 'Sprint Planning', participants: ['Mike', 'Sarah', 'Tom', 'Alex', 'Jessica', 'John'], duration: '2h', owner: 'Mike Ross', summary: 'Planned the upcoming two-week sprint, estimating stories and committing to the mobile integration epic as the primary goal alongside minor bug fixes.' },
    { projectTitle: 'Weekly Meeting', meetingTitle: 'Design System Update', participants: ['Sarah', 'Jessica'], duration: '45 min', owner: 'Sarah Chen', summary: 'Aligned on new token naming and updated the button and input components. Documentation will be refreshed and shared with engineering next week.' },
    { projectTitle: 'Minutex Product', meetingTitle: 'Backend Architecture', participants: ['Mike', 'Tom'], duration: '1h 30m', owner: 'Tom Baker', summary: 'Deep dive into scaling the notification service. Decided to move to an event-driven queue and to spike a proof of concept before committing to the migration.' },
    { projectTitle: 'Lulladream Product', meetingTitle: 'Frontend Sync', participants: ['Sarah', 'Alex'], duration: '30 min', owner: 'Alex Morgan', summary: 'Synced on component library adoption and agreed to migrate legacy views incrementally. Alex will set up a shared Storybook for review.' },
    { projectTitle: 'Weekly Meeting', meetingTitle: 'Project Kickoff', participants: ['David', 'Lisa', 'Mike'], duration: '1h', owner: 'David Park', summary: 'Kicked off the new analytics initiative, defining scope, key stakeholders, and a rough timeline. First milestone targets a working dashboard prototype in three weeks.' },
    { projectTitle: 'Minutex Product', meetingTitle: 'Quarterly Review', participants: ['Alex', 'David', 'Sarah', 'Mike', 'Lisa', 'Tom', 'Jessica'], duration: '2h 30m', owner: 'Alex Morgan', summary: 'Company-wide review of quarterly goals. Revenue exceeded target while churn stayed flat; leadership set stretch objectives for the next quarter focused on retention.' },
    { projectTitle: 'Lulladream Product', meetingTitle: 'Mobile App Feedback', participants: ['Sarah', 'Lisa'], duration: '45 min', owner: 'Sarah Chen', summary: 'Collected feedback from beta users of the mobile app. Crash reports are down, but users requested offline mode which will be scoped for a future release.' },
    { projectTitle: 'Weekly Meeting', meetingTitle: 'API Integration Discussion', participants: ['Tom', 'Alex'], duration: '1h', owner: 'Tom Baker', summary: 'Discussed the third-party API integration strategy, agreeing on a versioned contract and rate-limit handling. Alex will draft the integration spec.' },
  ];

  const statuses: MeetingStatus[] = ['completed', 'processing', 'failed'];
  const meetings = [];
  const today = new Date();

  for (let i = 0; i < 45; i++) {
    const randomBase = baseMeetings[Math.floor(random() * baseMeetings.length)];
    const randomDate = subDays(today, Math.floor(i / 2)); // Spread over days
    // Add random hours offset
    const finalDate = subHours(randomDate, Math.floor(random() * 8));

    // Mostly completed, occasionally processing/failed
    let status: MeetingStatus = 'completed';
    if (i % 7 === 3) status = 'processing';
    else if (i % 11 === 5) status = 'failed';

    meetings.push({
      id: `meeting-${i + 1}`,
      projectTitle: randomBase.projectTitle,
      meetingTitle: randomBase.meetingTitle,
      title: randomBase.meetingTitle, // Keep for backward compatibility
      date: finalDate,
      duration: randomBase.duration,
      participants: randomBase.participants,
      owner: randomBase.owner,
      summary: randomBase.summary,
      status,
      actionItemsCount: status === 'completed' ? (i % 9) + 1 : 0,
      filesCount: status === 'completed' ? (i % 5) : 0,
    });
  }

  return meetings;
};

export const meetings = generateMockMeetings();