import React, { useCallback, useState } from "react";

import BuyActionWindow from "./BuyActionWindow";

const GeneralContext = React.createContext({
  openOrderWindow: (uid, mode) => {},
  closeOrderWindow: () => {},
  dataVersion: 0,
  refreshData: () => {},
});

export const GeneralContextProvider = (props) => {
  // null = closed, otherwise { uid, mode: "BUY" | "SELL" }
  const [orderWindow, setOrderWindow] = useState(null);

  // Goes up by one after every order, so pages know to reload their data.
  const [dataVersion, setDataVersion] = useState(0);
  const refreshData = useCallback(() => setDataVersion((v) => v + 1), []);

  const openOrderWindow = (uid, mode = "BUY") => setOrderWindow({ uid, mode });
  const closeOrderWindow = () => setOrderWindow(null);

  return (
    <GeneralContext.Provider
      value={{ openOrderWindow, closeOrderWindow, dataVersion, refreshData }}
    >
      {props.children}
      {orderWindow && (
        <BuyActionWindow
          key={`${orderWindow.uid}-${orderWindow.mode}`}
          uid={orderWindow.uid}
          mode={orderWindow.mode}
        />
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
