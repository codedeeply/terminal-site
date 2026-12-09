import React, { useEffect } from 'react';
import { History } from '../interfaces/history';
import * as bin from './bin';
//import { useTheme } from './themeProvider';

interface ShellContextType {
  history: History[];
  command: string;
  lastCommandIndex: number;

  setHistory: (output: string, commandText?: string) => void;
  setCommand: (command: string) => void;
  setLastCommandIndex: (index: number) => void;
  execute: (command: string) => Promise<void>;
  clearHistory: () => void;
}

const ShellContext = React.createContext<ShellContextType>(null);

interface ShellProviderProps {
  children: React.ReactNode;
}

export const useShell = () => React.useContext(ShellContext);

export const ShellProvider: React.FC<ShellProviderProps> = ({ children }) => {
  const [init, setInit] = React.useState(true);
  const [history, _setHistory] = React.useState<History[]>([]);
  const [command, _setCommand] = React.useState<string>('');
  const [lastCommandIndex, _setLastCommandIndex] = React.useState<number>(0);
  //const { theme, setTheme } = useTheme();

  useEffect(() => {
    setCommand('banner');
  }, []);

  useEffect(() => {
    if (!init) {
      execute();
    }
  }, [command, init]);

  // Functional update so output from a slow (async) command doesn't drop
  // entries added while it was pending. The command text is captured per
  // invocation by the caller when available.
  const setHistory = (
    output: string,
    commandText: string = command.split(' ').slice(1).join(' '),
  ) => {
    _setHistory((prev) => [
      ...prev,
      {
        id: prev.length,
        date: new Date(),
        command: commandText,
        output,
      },
    ]);
  };

  const setCommand = (command: string) => {
    _setCommand([Date.now(), command].join(' '));

    setInit(false);
  };

  const clearHistory = () => {
    _setHistory([]);
  };

  const setLastCommandIndex = (index: number) => {
    _setLastCommandIndex(index);
  };

  const execute = async () => {
    const commandText = command.split(' ').slice(1).join(' ');
    const [cmd, ...args] = commandText.split(' ');

    switch (cmd) {
      case 'theme':
        //const output = await bin.theme(args, setTheme);
        //setHistory(output);
        setHistory(
          `Command not found: ${cmd}. Try 'help' to get started.`,
          commandText,
        );
        break;
      case 'clear':
        clearHistory();
        break;
      case '':
        setHistory('', commandText);
        break;
      default: {
        if ((await (await bin.getAllowedCommands(null)).indexOf(cmd)) === -1) {
          setHistory(
            `Command not found: ${cmd}. Try 'help' to get started.`,
            commandText,
          );
        } else {
          try {
            const output = await bin[cmd](args);

            setHistory(output, commandText);
          } catch (error) {
            setHistory(error.message, commandText);
          }
        }
      }
    }
  };

  return (
    <ShellContext.Provider
      value={{
        history,
        command,
        lastCommandIndex,
        setHistory,
        setCommand,
        setLastCommandIndex,
        execute,
        clearHistory,
      }}
    >
      {children}
    </ShellContext.Provider>
  );
};
