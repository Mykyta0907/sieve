import { t } from "../i18n";
import { ApiError, NotImplementedError } from "../lib/errors";
import { API_BASE_URL, jsonBody, requestJson, requestVoid } from "./http";
import type {
  AtsReport,
  AuthSession,
  CoverageState,
  Insights,
  Job,
  Profile,
  Resume,
  ResumeDraft,
  ResumeSource,
  SubmitAck,
} from "./types";


export interface SieveApi {
  loginWithGoogle(idToken: string): Promise<AuthSession>;

  listJobs(): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  submit(input: string): Promise<SubmitAck[]>;
  retry(id: string): Promise<void>;
  setArchived(id: string, archived: boolean): Promise<void>;
  overrideCoverage(
      jobId: string,
      requirementId: string,
      coverage: CoverageState,
  ): Promise<void>;

  getProfile(): Promise<Profile>;
  saveProfile(profile: Profile): Promise<Profile>;

  getResume(): Promise<Resume | null>;
  saveResume(text: string, source?: ResumeSource): Promise<Resume>;
  runAtsCheck(jobId?: string): Promise<AtsReport>;

  getInsights(): Promise<Insights>;
}

const jobPath = (id: string) => `/jobs/${ encodeURIComponent(id) }`;

const MAX_RESUME_CHARS = 100_000;

const httpApi: SieveApi = {
  loginWithGoogle(idToken) {
    return requestJson<AuthSession>("/auth/google", { method: "POST", ...jsonBody({ idToken }) });
  },

  listJobs() {
    return requestJson<Job[]>("/jobs");
  },

  async getJob(id) {
    try {
      return await requestJson<Job>(jobPath(id));
    }
    catch (err) {
      if (err instanceof ApiError && err.status === 404) return undefined;
      throw err;
    }
  },

  submit(input) {
    return requestJson<SubmitAck[]>("/jobs", { method: "POST", ...jsonBody({ input }) });
  },

  retry(id) {
    return requestVoid(`${ jobPath(id) }/retry`, { method: "POST" });
  },

  setArchived(id, archived) {
    return requestVoid(jobPath(id), { method: "PATCH", ...jsonBody({ archived }) });
  },

  overrideCoverage(jobId, requirementId, coverage) {
    return requestVoid(
        `${ jobPath(jobId) }/requirements/${ encodeURIComponent(requirementId) }`,
        { method: "PATCH", ...jsonBody({ coverage }) },
    );
  },

  getProfile() {
    return requestJson<Profile>("/profile");
  },

  saveProfile(profile) {
    return requestJson<Profile>("/profile", { method: "PUT", ...jsonBody(profile) });
  },

  async getResume() {
    try {
      return await requestJson<Resume>("/resume");
    }
    catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  },

  saveResume(text, source) {
    if (text.length > MAX_RESUME_CHARS) {
      return Promise.reject(
          new Error(
              t("resume.tooLong", { count: text.length, limit: MAX_RESUME_CHARS }),
          ),
      );
    }

    const draft: ResumeDraft = {
      filename: source?.filename ?? t("resume.source.pasted"),
      format: source?.format ?? "pasted",
      text,
      layout: source?.layout,
    };
    return requestJson<Resume>("/resume", { method: "PUT", ...jsonBody(draft) });
  },

  runAtsCheck(jobId) {

    return requestJson<AtsReport>("/ats", { method: "POST", ...jsonBody({ jobId }) });
  },

  getInsights() {
    return Promise.reject(new NotImplementedError("GET /insights"));
  },
};

export const api: SieveApi = httpApi;

export { API_BASE_URL };
