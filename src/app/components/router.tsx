import * as React from "react";
import { Link as RouterLink, LinkProps as RouterLinkProps, useSearchParams as useRouterSearchParams } from "react-router-dom";

// Re-export Link from react-router-dom
export const Link = RouterLink;

// Re-export useSearchParams from react-router-dom
export const useSearchParams = useRouterSearchParams;

// Export types
export type LinkProps = RouterLinkProps;
