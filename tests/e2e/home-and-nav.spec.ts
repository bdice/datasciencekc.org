import { expect, test } from "@playwright/test";

test("home page smoke test", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Data Science Kansas City/i);
  await expect(
    page.getByText("Connecting, Learning, and Growing Together in the Heart of America")
  ).toBeVisible();
  // The top section renders only when the live Meetup feed has upcoming events
  // and/or an unexpired announcement exists. Both inputs change without repo
  // edits, so assert the contract - at least one box - not one fixed state.
  const nextEventHeading = page.getByRole("heading", { level: 2, name: "Next Event" });
  const announcementsHeading = page.getByRole("heading", { level: 2, name: "Announcements" });
  await expect(nextEventHeading.or(announcementsHeading).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Announcements" })).toBeVisible();
  // The Meetup CTA lives inside the Next Event box; assert it when that box renders.
  if (await nextEventHeading.isVisible()) {
    await expect(page.getByRole("link", { name: /See all events on Meetup/i })).toBeVisible();
  }
  await expect(page.locator('iframe[src*="youtube.com"]')).toBeAttached();

  const currentSponsors = page
    .getByText("2026-2027 Sponsors:")
    .locator("xpath=following-sibling::ul[1]");
  await expect(currentSponsors.locator("li")).toHaveText([
    "C2FO — Partner",
    "Burns & McDonnell — Partner"
  ]);
  await expect(page.getByText("Past sponsors include:")).toBeVisible();
});

test("expired announcement is hidden from the home page", async ({ page }) => {
  await page.goto("http://127.0.0.1:1314/");

  await expect(
    page.getByText("Connecting, Learning, and Growing Together in the Heart of America")
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Announcements" })).toHaveCount(0);
});

test("mobile nav opens, shows links, and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const menuButton = page.getByTestId("mobile-menu-button");
  const menuWrapper = page.getByTestId("mobile-menu-wrapper");

  await expect(menuWrapper).toHaveCSS("visibility", "hidden");
  await menuButton.click();

  await expect(menuWrapper).toHaveCSS("visibility", "visible");
  await expect(menuWrapper.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(menuWrapper.getByRole("link", { name: "Announcements" })).toBeVisible();

  await page.getByTestId("mobile-menu-close-button").click();
  await expect(menuWrapper).toHaveCSS("visibility", "hidden");
});

test("announcements index page loads", async ({ page }) => {
  await page.goto("/posts/");
  await expect(page).toHaveTitle(/Announcements/i);
  await expect(page.locator("main header h1")).toHaveText(/Announcements/i);
  await expect(
    page.getByRole("link", { name: /Call for Speakers: Startup Showcase \(May 14, 2026\)/i })
  ).toBeVisible();
});

test("home nav link from posts returns to home page", async ({ page }) => {
  await page.goto("/posts/");
  await page.getByRole("link", { name: "Home" }).first().click();
  await expect(page).toHaveURL("/");
});

test("2026-2027 event schedule post loads", async ({ page }) => {
  await page.goto("/posts/2026-08-21-save-the-dates-2026-2027/");
  await expect(page).toHaveTitle(/Save the Dates: Data Science KC's 2026-2027 Season/i);
  await expect(page.getByRole("heading", { name: "2026-2027 Tentative Schedule" })).toBeVisible();
  await expect(page.getByRole("link", { name: /RSVP for the September event/i })).toBeVisible();
});

test("call for speakers post loads", async ({ page }) => {
  await page.goto("/posts/2026-02-22-startup-showcase/");
  await expect(page).toHaveTitle(/Call for Speakers: Startup Showcase \(May 14, 2026\)/i);
  await expect(page.locator("main article header h1")).toContainText("Startup Showcase");
});

test("university showcase post loads", async ({ page }) => {
  await page.goto("/university-showcase/");
  await expect(page).toHaveTitle(/Call for Speakers: University Showcase \(Nov\. 12, 2026\)/i);
  await expect(page.getByRole("heading", { name: /About the University Showcase/i })).toBeVisible();
  await expect(page.getByText(/third annual Student Showcase event/i)).toBeVisible();
  await expect(page.getByRole("link", { name: /Register for the event on Meetup/i })).toHaveAttribute(
    "href",
    "https://www.meetup.com/data-science-kc/events/316505128/"
  );
  await expect(page.getByRole("link", { name: /Submit your talk: Sign up to present/i })).toHaveAttribute(
    "href",
    "https://docs.google.com/forms/d/1WlmbJ2sjKnnNVCKGhDXJniJgPaHLys1sszCwUI-Mzp0/viewform"
  );
  await expect(page.getByText(/Thursday, November 12, 2026 @ 6:00 PM/)).toBeVisible();
  await expect(page.getByText(/different building at Burns & McDonnell than last year/i)).toBeVisible();
  await expect(page.getByText(/submit a presentation idea/i)).toBeVisible();
});
