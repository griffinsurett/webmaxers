// src/components/Menu/HamburgerMenuDrawer.tsx
/**
 * Mobile Menu Drawer — the hamburger and the full-screen menu it opens.
 *
 * The panel slides up over the whole viewport and passes behind the header,
 * which stays on top while it is open (`mobile-menu-open`, menu.css), so the
 * logo stays visible and the hamburger turns into the close button. Links are
 * large plain text (MobileMenuItem); an item with children opens its submenu
 * by sliding the levels sideways, with a Back button. The bar along the bottom
 * (legal links, privacy choices, social profiles) is passed in as `children`
 * by MenuVariant, so it is the same markup the site footer renders.
 */

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Modal from "@/components/Modal";
import MobileMenuItem from "@/components/LoopComponents/Menu/MobileMenuItem";
import HamburgerButton from "./HamburgerButton";

interface MobileMenuDrawerProps {
  items: any[];
  currentPath: string;
  /** The bar along the bottom of the panel (legal links, socials). */
  children?: ReactNode;
  className?: string;
  hamburgerTransform?: boolean;
  closeButton?: boolean;
}

interface MenuLevel {
  title: string;
  items: any[];
}

export default function MobileMenuDrawer({
  items,
  currentPath,
  children,
  className = "",
  hamburgerTransform = true,
  closeButton = false,
}: MobileMenuDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStack, setMenuStack] = useState<MenuLevel[]>(() => [
    { title: "Main Menu", items },
  ]);

  const resetMenuStack = useCallback(() => {
    setMenuStack([{ title: "Main Menu", items }]);
  }, [items]);

  useEffect(() => {
    resetMenuStack();
  }, [resetMenuStack]);

  // Lifts the header above the panel while the menu is open (menu.css).
  useEffect(() => {
    document.documentElement.classList.toggle("mobile-menu-open", isOpen);
    return () => document.documentElement.classList.remove("mobile-menu-open");
  }, [isOpen]);

  const toggleMenu = useCallback(
    (forced?: boolean) => {
      setIsOpen((prev) => {
        const next = typeof forced === "boolean" ? forced : !prev;
        if (!next) resetMenuStack();
        return next;
      });
    },
    [resetMenuStack],
  );

  const handleNavigate = () => toggleMenu(false);

  const handleOpenSubmenu = (title: string, nextItems: any[]) => {
    if (!nextItems?.length) return;
    setMenuStack((prev) => [...prev, { title, items: nextItems }]);
  };

  const handleBack = () => {
    setMenuStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const slideOffset = (menuStack.length - 1) * 100;

  return (
    <>
      <HamburgerButton
        isOpen={isOpen}
        onChange={() => toggleMenu()}
        hamburgerTransform={hamburgerTransform}
        ariaLabel={isOpen ? "Close menu" : "Open menu"}
      />

      <Modal
        isOpen={isOpen}
        onClose={() => toggleMenu(false)}
        position="center"
        animation="slide-up"
        className="w-full max-w-full h-full bg-linear-to-r from-surface to-bg p-0 rounded-none"
        overlayClass="bg-black/50"
        closeButton={closeButton}
        ariaLabel="Mobile navigation menu"
        ssr={false}
      >
        <nav
          className={`${className} relative h-full w-full overflow-hidden`}
          aria-label="Mobile navigation"
        >
          {/* The links start below the header (logo / close), which sits over
              the top of the panel. */}
          <div
            className="mobile-menu-content inner-section absolute inset-x-0 bottom-40"
            style={{ top: "var(--site-header-height, 5rem)" }}
          >
            <div className="relative flex h-full w-full justify-center overflow-hidden">
              <div
                className="flex h-full w-full transition-transform duration-300 ease-in-out"
                style={{ transform: `translateX(-${slideOffset}%)` }}
              >
                {menuStack.map((level, index) => (
                  <div
                    key={`${level.title}-${index}`}
                    className="h-full w-full flex-shrink-0"
                    aria-hidden={index !== menuStack.length - 1}
                    inert={index !== menuStack.length - 1 ? true : undefined}
                  >
                    <div
                      className={`mx-auto flex h-full w-full max-w-[18rem] md:max-w-[22rem] flex-col text-left ${
                        index === 0 ? "justify-center" : ""
                      }`}
                    >
                      {index > 0 && (
                        <button
                          type="button"
                          onClick={handleBack}
                          className="mb-6 flex items-center gap-2 text-text hover:underline"
                          aria-label={`Go back to ${menuStack[index - 1]?.title ?? "previous menu"}`}
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                          Back
                        </button>
                      )}

                      <div className={`overflow-y-auto overflow-x-hidden ${index > 0 ? "min-h-0 flex-1" : "max-h-full"}`}>
                        <ul className="group/menu m-0 p-0 list-none text-left">
                          {level.items.map((item) => (
                            <MobileMenuItem
                              key={item.id}
                              {...item}
                              currentPath={currentPath}
                              onNavigate={handleNavigate}
                              onOpenSubmenu={(submenu) => handleOpenSubmenu(submenu.title, submenu.items)}
                            />
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {children && (
            <div className="absolute inset-x-0 bottom-0 border-t border-heading/10">
              {children}
            </div>
          )}
        </nav>
      </Modal>
    </>
  );
}
