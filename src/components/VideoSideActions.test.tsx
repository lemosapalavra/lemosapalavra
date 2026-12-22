import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import VideoSideActions from "./VideoSideActions";

describe("controles padronizados dos vídeos", () => {
  it("exibe apenas compartilhar e fechar", () => {
    const onClose = vi.fn();
    render(<VideoSideActions videoId="lemosplay:teste" title="Teste" onClose={onClose} />);
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Compartilhar vídeo" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Fechar vídeo" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
  it("mantém o link específico do vídeo ao compartilhar", () => {
    render(<VideoSideActions videoId="lemosplay:teste" title="Teste" onClose={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Compartilhar vídeo" }));
    const input = screen.getByRole("textbox", { name: "Link do vídeo" }) as HTMLInputElement;
    expect(new URL(input.value).pathname).toBe("/lemosplay");
    expect(new URL(input.value).searchParams.get("video")).toBe("teste");
    expect(screen.getByRole("link", { name: "WhatsApp" })).toBeTruthy();
  });
});
