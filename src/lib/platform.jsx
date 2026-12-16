import React from "react"
import { PlatformContext, usePlatformData } from "./platform-data"

export const PlatformProvider = ({ children }) => {
  const value = usePlatformData()
  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>
}
