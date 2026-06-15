import {
  buildGrowthSeries,
  mapAdminRecentUser,
  sortUsersByCreatedAtDesc,
  toMillis,
} from "./admin-analytics";

describe("admin analytics helpers", () => {
  it("normalizes Firestore-like timestamps into millis", () => {
    expect(toMillis({ seconds: 1 })).toBe(1000);
    expect(toMillis("2026-06-01T10:00:00.000Z")).toBe(1780308000000);
    expect(toMillis(undefined)).toBe(0);
  });

  it("maps admin users without leaking extra fields", () => {
    expect(
      mapAdminRecentUser("user-001", {
        fullName: "  Ana Perez  ",
        email: "ANA@UNIVERSIDAD.CL ",
        career: " Ingeniería ",
        campus: " Central ",
        status: "active",
        createdAt: { seconds: 1 },
      }),
    ).toEqual({
      uid: "user-001",
      fullName: "Ana Perez",
      email: "ana@universidad.cl",
      career: "Ingeniería",
      campus: "Central",
      status: "active",
      createdAt: "1970-01-01T00:00:01.000Z",
    });
  });

  it("sorts users by createdAt desc and pushes missing dates to the end", () => {
    const sorted = sortUsersByCreatedAtDesc([
      {
        uid: "user-002",
        fullName: "Bruno",
        email: "bruno@demo.cl",
        career: null,
        campus: null,
        status: "active",
        createdAt: null,
      },
      {
        uid: "user-001",
        fullName: "Ana",
        email: "ana@demo.cl",
        career: null,
        campus: null,
        status: "active",
        createdAt: "2026-06-10T12:00:00.000Z",
      },
      {
        uid: "user-003",
        fullName: "Carlos",
        email: "carlos@demo.cl",
        career: null,
        campus: null,
        status: "active",
        createdAt: "2026-06-05T12:00:00.000Z",
      },
    ]);

    expect(sorted.map((user) => user.uid)).toEqual(["user-001", "user-003", "user-002"]);
  });

  it("builds the last six months growth series from valid createdAt values", () => {
    const growth = buildGrowthSeries(
      [
        { createdAt: "2026-06-10T12:00:00.000Z" },
        { createdAt: "2026-06-01T12:00:00.000Z" },
        { createdAt: "2026-04-20T12:00:00.000Z" },
        { createdAt: null },
      ],
      new Date("2026-06-14T12:00:00.000Z"),
    );

    expect(growth).toEqual([
      { month: "Ene", value: 0 },
      { month: "Feb", value: 0 },
      { month: "Mar", value: 0 },
      { month: "Abr", value: 1 },
      { month: "May", value: 0 },
      { month: "Jun", value: 2 },
    ]);
  });

  it("returns an empty series when there are no valid createdAt values", () => {
    expect(
      buildGrowthSeries([{ createdAt: null }, { createdAt: undefined }], new Date("2026-06-14")),
    ).toEqual([]);
  });
});
