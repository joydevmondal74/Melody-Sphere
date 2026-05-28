jest.mock("./lib/appConfig", () => ({
  appConfig: {
    supabaseUrl: "",
    supabaseAnonKey: "",
  },
  isSupabaseConfigured: false,
}));

jest.mock("./lib/supabaseClient", () => ({
  supabase: null,
}));

import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders the rebuilt music workspace", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { name: /your music, organized by mood/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: /cloud accounts are ready/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: /find songs and play them instantly/i })
  ).toBeInTheDocument();
});
