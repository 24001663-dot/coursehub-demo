
import { describe, it, expect, vi, afterEach } from "vitest";

import {
  getCourses,
  getSections,
  getEnrollments,
  createEnrollment,
  deleteEnrollment,
} from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("CourseHub API services", () => {
  it("GET /courses should call the correct endpoint", async () => {
    const mockData = [{ id: 1, name: "Course A" }];

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockData,
    });

    vi.stubGlobal("fetch", mockFetch);

    const result = await getCourses();

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/courses"),
      expect.objectContaining({
        headers: { "Content-Type": "application/json" },
      })
    );
    expect(result).toEqual(mockData);
  });

  it("GET /sections should call the correct endpoint", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });

    vi.stubGlobal("fetch", mockFetch);

    await getSections();

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/sections"),
      expect.any(Object)
    );
  });

  it("GET student enrollments should include student ID", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [],
    });

    vi.stubGlobal("fetch", mockFetch);

    await getEnrollments(22000004);

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/students/22000004/enrollments"),
      expect.any(Object)
    );
  });

  it("POST enrollment should send the correct request body", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ message: "Enrollment successful" }),
    });

    vi.stubGlobal("fetch", mockFetch);

    await createEnrollment(22000004, "WEB-01");

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining("/enrollments"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          student_id: 22000004,
          class_section_id: "WEB-01",
        }),
      })
    );
  });

  it("DELETE enrollment should call the correct endpoint", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });

    vi.stubGlobal("fetch", mockFetch);

    const result = await deleteEnrollment(22000004, "WEB-01");

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining(
        "/enrollments/22000004/WEB-01"
      ),
      expect.objectContaining({
        method: "DELETE",
      })
    );

    expect(result).toBeNull();
  });

  it("should throw an error when the API returns HTTP error", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ detail: "Enrollment not found" }),
    });

    vi.stubGlobal("fetch", mockFetch);

    await expect(
      deleteEnrollment(22000004, "WEB-01")
    ).rejects.toThrow("Enrollment not found");
  });
});
