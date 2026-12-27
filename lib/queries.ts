import { usingDatabase } from "./db";
import * as json from "./queries-json";
import * as pg from "./queries-pg";

export type { SurveyResponse } from "./queries-json";

function impl() {
  return usingDatabase() ? pg : json;
}

export const listUpcomingNights = (...args: Parameters<typeof json.listUpcomingNights>) =>
  impl().listUpcomingNights(...args);
export const listNights = (...args: Parameters<typeof json.listNights>) => impl().listNights(...args);
export const getNight = (...args: Parameters<typeof json.getNight>) => impl().getNight(...args);
export const getNightByCode = (...args: Parameters<typeof json.getNightByCode>) =>
  impl().getNightByCode(...args);
export const listCities = (...args: Parameters<typeof json.listCities>) => impl().listCities(...args);
export const listPeople = (...args: Parameters<typeof json.listPeople>) => impl().listPeople(...args);
export const getPerson = (...args: Parameters<typeof json.getPerson>) => impl().getPerson(...args);
export async function upsertPerson(...args: Parameters<typeof json.upsertPerson>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.upsertPerson(...args);
}
export async function addRole(...args: Parameters<typeof json.addRole>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addRole(...args);
}
export async function saveForm(...args: Parameters<typeof json.saveForm>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.saveForm(...args);
}
export const listHosts = (...args: Parameters<typeof json.listHosts>) => impl().listHosts(...args);
export async function upsertHost(...args: Parameters<typeof json.upsertHost>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.upsertHost(...args);
}
export const listVenues = (...args: Parameters<typeof json.listVenues>) => impl().listVenues(...args);
export const getVenue = (...args: Parameters<typeof json.getVenue>) => impl().getVenue(...args);
export async function saveVenueRecord(...args: Parameters<typeof json.saveVenueRecord>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.saveVenueRecord(...args);
}
export async function saveNightRecord(...args: Parameters<typeof json.saveNightRecord>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.saveNightRecord(...args);
}
export const getNightRecord = (...args: Parameters<typeof json.getNightRecord>) =>
  impl().getNightRecord(...args);
export const blankNightRecord = (...args: Parameters<typeof json.blankNightRecord>) =>
  json.blankNightRecord(...args);
export const listTopics = (...args: Parameters<typeof json.listTopics>) => impl().listTopics(...args);
export const getTopic = (...args: Parameters<typeof json.getTopic>) => impl().getTopic(...args);
export const listTopicItems = (...args: Parameters<typeof json.listTopicItems>) =>
  impl().listTopicItems(...args);
export const buildLiveSlides = (...args: Parameters<typeof json.buildLiveSlides>) =>
  impl().buildLiveSlides(...args);
export const getLiveSession = (...args: Parameters<typeof json.getLiveSession>) =>
  impl().getLiveSession(...args);
export async function setSlideIndex(...args: Parameters<typeof json.setSlideIndex>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.setSlideIndex(...args);
}
export async function startTimer(...args: Parameters<typeof json.startTimer>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.startTimer(...args);
}
export const pollResults = (...args: Parameters<typeof json.pollResults>) =>
  impl().pollResults(...args);
export async function castVote(...args: Parameters<typeof json.castVote>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.castVote(...args);
}
export async function addGuestQuestion(...args: Parameters<typeof json.addGuestQuestion>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addGuestQuestion(...args);
}
export const listGuestQuestions = (...args: Parameters<typeof json.listGuestQuestions>) =>
  impl().listGuestQuestions(...args);
export async function setQuestionStatus(...args: Parameters<typeof json.setQuestionStatus>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.setQuestionStatus(...args);
}
export const listRsvps = (...args: Parameters<typeof json.listRsvps>) => impl().listRsvps(...args);
export async function addRsvp(...args: Parameters<typeof json.addRsvp>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addRsvp(...args);
}
export async function setMemberTier(...args: Parameters<typeof json.setMemberTier>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.setMemberTier(...args);
}
export async function setPersonRoles(...args: Parameters<typeof json.setPersonRoles>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.setPersonRoles(...args);
}
export async function updateNotes(...args: Parameters<typeof json.updateNotes>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.updateNotes(...args);
}
export async function addSurveyResponse(...args: Parameters<typeof json.addSurveyResponse>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addSurveyResponse(...args);
}
export const listSurveyResponses = (...args: Parameters<typeof json.listSurveyResponses>) =>
  impl().listSurveyResponses(...args);
export async function addHostApplication(...args: Parameters<typeof json.addHostApplication>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addHostApplication(...args);
}
export const listHostApplications = (...args: Parameters<typeof json.listHostApplications>) =>
  impl().listHostApplications(...args);
export async function updateHostApplication(...args: Parameters<typeof json.updateHostApplication>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.updateHostApplication(...args);
}
export async function addNightRecap(...args: Parameters<typeof json.addNightRecap>) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addNightRecap(...args);
}
export const listNightRecaps = (...args: Parameters<typeof json.listNightRecaps>) =>
  impl().listNightRecaps(...args);

export async function saveTopicRecord(topic: Parameters<typeof pg.saveTopicRecord>[0]) {
  if (!usingDatabase()) throw new Error("Topics can be edited when DATABASE_URL is set.");
  return pg.saveTopicRecord(topic);
}

export async function deleteTopicRecord(id: string) {
  if (!usingDatabase()) throw new Error("Topics can be edited when DATABASE_URL is set.");
  return pg.deleteTopicRecord(id);
}

export async function saveTopicItem(item: Parameters<typeof pg.saveTopicItem>[0]) {
  if (!usingDatabase()) throw new Error("Topics can be edited when DATABASE_URL is set.");
  return pg.saveTopicItem(item);
}

export async function deleteTopicItemRecord(id: string) {
  if (!usingDatabase()) throw new Error("Topics can be edited when DATABASE_URL is set.");
  return pg.deleteTopicItemRecord(id);
}

export async function deleteNightRecord(id: string) {
  if (!usingDatabase()) throw new Error("Nights can be edited when DATABASE_URL is set.");
  return pg.deleteNightRecord(id);
}

export async function deleteVenueRecord(id: string) {
  if (!usingDatabase()) throw new Error("Venues can be edited when DATABASE_URL is set.");
  return pg.deleteVenueRecord(id);
}

export async function deletePersonRecord(id: string) {
  if (!usingDatabase()) throw new Error("People can be edited when DATABASE_URL is set.");
  return pg.deletePersonRecord(id);
}

export async function rsvpForMember(input: {
  nightId: string;
  personId: string;
  email: string;
}) {
  if (!usingDatabase()) {
    throw new Error("This form cannot save right now. The database is not connected.");
  }
  return pg.rsvpForMember(input);
}

export async function listMembersWithUsage() {
  if (!usingDatabase()) return [];
  return pg.listMembersWithUsage();
}

export async function importMembers(emails: string[], plan: "monthly" | "yearly" = "monthly") {
  if (!usingDatabase()) throw new Error("Members can be imported when DATABASE_URL is set.");
  return pg.importMembers(emails, plan);
}

export async function saveMember(input: {
  email: string;
  name?: string;
  status?: "active" | "paused" | "cancelled";
  plan?: "monthly" | "yearly";
}) {
  if (!usingDatabase()) throw new Error("Members can be edited when DATABASE_URL is set.");
  return pg.saveMember(input);
}

export async function addContactMessage(input: { name: string; email: string; message: string }) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addContactMessage(input);
}

export async function addBusinessLead(input: {
  name: string;
  email: string;
  company: string;
  city: string;
  notes: string;
}) {
  if (!usingDatabase()) throw new Error("This form cannot save right now. The database is not connected.");
  return pg.addBusinessLead(input);
}
