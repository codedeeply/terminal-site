import packageJson from '../../../package.json';
import * as bin from './index';
import { formatDistanceToNow } from 'date-fns';
import { getQuote } from '../../api';
import { usageText } from '../usageText';

// Blacklist prevents certain commands from being autofilled or listed in help list
export const commandBlacklist = [
  'canWriteToClipboard',
  'getAllowedCommands',
  'commandBlacklist',
  'theme',
  'copyToClipboard',
  'triggerRestart',
  'restartResult',
];

export const getAllowedCommands = async (args: string[]): Promise<string[]> => {
  const commands = [];
  const commandsAll = Object.keys(bin)
    .sort()
    .forEach(function (command, index) {
      if (commandBlacklist.indexOf(command) > -1) {
        // It's blacklisted! Next...
        true;
      } else {
        commands.push(command);
      }
    });

  return commands;
};

export const help = async (args: string[]): Promise<string> => {
  const commands = await getAllowedCommands(args);

  return `Available commands:\n${commands.join(
    ', ',
  )}\n\n[tab]\t trigger completion.\n[ctrl+l] clear terminal.\n[ctrl+c] cancel command.`;
};

export const echo = async (args: string[]): Promise<string> => {
  return args.join(' ');
};

export class restartResult {
  success: boolean;
  message: string;
  timeoutID: any;
}

export const triggerRestart = async (
  timeInSeconds: number,
): Promise<restartResult> => {
  var result = new restartResult();
  result.success = false;
  result.message = 'An unexpected error occurred while triggering restart.';
  result.timeoutID = NaN;
  if (timeInSeconds > 10 || timeInSeconds < 0) {
    result.success = false;
    result.message = 'Number of seconds must be between 0 and 10.';
    return result;
  }
  try {
    const timeInMS = timeInSeconds * 1000;
    const restartTimeoutID = setTimeout(function () {
      localStorage.removeItem('restartTimeoutID');
      window.location.reload();
    }, timeInMS);
    result.success = true;
    result.message =
      'Restarting your connection in ' + timeInSeconds + ' seconds.';
    result.timeoutID = restartTimeoutID;
  } catch {
    result.success = false;
    result.message = 'An unexpected error occurred while triggering restart.';
  }
  return result;
};

export const restart = async (args: string[]): Promise<string> => {
  const restartUsage = new usageText();
  const reason = args.join('+');
  var result = '';

  restartUsage.about = 'Restarts client connection to server.\n';
  restartUsage.usage = `
Usage:
  restart (<time in seconds [1s - 10s] | now>) [default: now]
  restart -a
  restart -h | --help

Options:
  -h --help     Show this screen.
  -a            Aborts a pending restart.
  `;

  const restartInSeconds = parseInt(reason);

  try {
    if (!isNaN(restartInSeconds)) {
      // is a number
      if (restartInSeconds > 10 || restartInSeconds < 0) {
        result = 'Number of seconds must be between 0 and 10.';
        return result;
      }
      const restartResultObj = await triggerRestart(restartInSeconds);
      localStorage.setItem('restartTimeoutID', restartResultObj.timeoutID);
      return restartResultObj.message;
    }
  } catch {}

  switch (reason) {
    case '--help':
    case '-h': {
      result = restartUsage.getFullUsage();
      break;
    }
    case '-a': {
      if (localStorage.getItem('restartTimeoutID') === null) {
        return 'There is no active restart to abort.';
      }
      clearTimeout(localStorage.getItem('restartTimeoutID'));
      localStorage.removeItem('restartTimeoutID');
      return 'The scheduled restart was aborted successfully.';
    }
    case 'now':
    default: {
      const restartResult = await triggerRestart(1.5);
      if (restartResult.success) {
        return 'Restarting your connection now...';
      } else {
        return restartResult.message;
      }
    }
  }
  return result;
};

export const whoami = async (args: string[]): Promise<string> => {
  return localStorage.getItem('ps1user');
};

export const date = async (args: string[]): Promise<string> => {
  return new Date().toString();
};

export const portfolio = async (args: string[]): Promise<string> => {
  window.open('https://samthacker.me', '_self');

  return 'Opening portfolio...';
};

export const email = async (args: string[]): Promise<string> => {
  const reason = args.join('+');
  var result = '';

  var emailUsage = new usageText();
  emailUsage.about = 'Provides my email address in a number of formats.\n';

  emailUsage.usage = `
Usage:
  email (--copy | --open)
  email -h | --help

Options:
  -h --help     Show this screen.
  --copy        Copy output to clipboard instead of printing to screen.
  --open        Begins composing an email to me using mailto.
  `;

  if (!reason) {
    return emailUsage.getFullUsage();
  }

  switch (reason) {
    case '--help':
    case '-h': {
      result = emailUsage.getFullUsage();
      break;
    }
    case '--open': {
      window.open('mailto:code@codedeep.ly');
      return 'Opening mailto:code@codedeep.ly...';
      break;
    }
    case '--copy': {
      await copyToClipboard('code@codedeep.ly').then(
        () => {
          result = 'Copied email to clipboard successfully.';
        },
        () => {
          result = 'Unable to write to clipboard.';
        },
      );
      break;
    }
    default: {
      result = `Option not supported.\n${emailUsage.getUsage()}`;
    }
  }

  return result;
};

export const vi = async (args: string[]): Promise<string> => {
  return `why use vi? try 'emacs'.`;
};

export const vim = async (args: string[]): Promise<string> => {
  return `why use vim? try 'emacs'.`;
};

export const emacs = async (args?: string[]): Promise<string> => {
  return `really? emacs? you should be using 'vim'`;
};

export const nano = async (args?: string[]): Promise<string> => {
  return `you're much better off using 'vim'. trust me.`;
};

export const sudo = async (args?: string[]): Promise<string> => {
  setTimeout(function () {
    window.open('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  }, 1000);

  if (args[0] !== undefined) {
    return `Permission denied: unable to run the command '${args[0]}' as root.`;
  } else {
    return `Permission denied: unable to run the command as root.`;
  }
};

export const repo = async (args?: string[]): Promise<string> => {
  window.open('https://github.com/codedeeply/terminal-site', '_blank');

  return 'Opening repository...';
};

export const why = async (args?: string[]): Promise<string> => {
  const reason = args.join('+');
  var result = '';

  const whyUsage = new usageText();
  whyUsage.about = 'Why, indeed...\n';

  whyUsage.usage = `
Usage:
  why philosophical
  why nerdy
  why -h | --help

Options:
  -h --help     Show this screen.
  `;

  if (!reason) {
    return whyUsage.getFullUsage();
  }

  switch (reason) {
    case '--help':
    case '-h': {
      result = whyUsage.getFullUsage();
      break;
    }
    case 'philosophical': {
      result =
        'The terminal is an extension of all technology we use. It allows us to connect with it directly, to create a dialogue -- a conversation. But is this really a conversation if the answers to your queries have been determined before you even send them?';
      break;
    }
    case 'nerdy': {
      result = 'Because terminals are cool, why else?';
      break;
    }
    default: {
      result = `Option not supported.\n${whyUsage.getUsage()}`;
    }
  }

  return result;
};

export const uptime = async (args?: string[]): Promise<string> => {
  const visitedAt = new Date(
    localStorage.getItem('visitedAt') || new Date().toString(),
  );
  var uptime = formatDistanceToNow(visitedAt, { includeSeconds: true });

  return uptime;
};

export const quote = async (args?: string[]): Promise<string> => {
  const quote = await getQuote();

  return quote.quote;
};

/** Checks if copying an image to clipboard is supported by the browser.
 *  @see https://developer.mozilla.org/en-US/docs/Web/API/Permissions_API (clipboard-write permission)
 */
export async function canWriteToClipboard() {
  try {
    const clipboardtest = 'clipboard-write';
    const result = await navigator.permissions.query({
      name: 'clipboard-write' as PermissionName,
    });
    return result.state == 'granted' || result.state == 'prompt';
  } catch (error) {
    return false;
  }
}

/** Easy function to handle copying content to the clipboard.
 * @param texttocopy - the content to copy to the clipboard
 * @returns true|false
 */
export const copyToClipboard = async (textToCopy): Promise<Boolean> => {
  var clipwriteable = await canWriteToClipboard();
  if (!clipwriteable) {
    return false;
  }
  var item_copy = [
    new ClipboardItem({
      'text/plain': new Blob([textToCopy], { type: 'text/plain' }),
    }),
  ];
  await navigator.clipboard.write(item_copy).then(
    () => {
      return true;
    },
    () => {
      return false;
    },
  );
  return false;
};

// Single source of truth for the public key: public/PGP.txt (served at /PGP.txt).
const fetchPublicKey = async (): Promise<string> => {
  const res = await fetch('/PGP.txt');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};

export const gpg = async (args?: string[]): Promise<string> => {
  var result = '';
  const reason = args.join('+');
  const fingerprint = '5B81 0DBB 6B90 EDBF 4350 CD9E E808 39F2 3C2A 5FE8';

  const gpgUsage = new usageText();
  gpgUsage.about =
    'Provides my public GPG information.\nThe public key is also served at /PGP.txt.\n';

  gpgUsage.usage = `
Usage:
  gpg public [--copy]
  gpg finger[print] [--copy]
  gpg -h | --help

Options:
  -h --help     Show this screen.
  --copy        Copy output to clipboard instead of printing to screen.
    `;

  if (!reason) {
    return gpgUsage.getFullUsage();
  }

  switch (reason) {
    case '--help':
    case '-h': {
      result = gpgUsage.getFullUsage();
      break;
    }
    case 'finger':
    case 'fingerprint': {
      result = fingerprint;
      break;
    }
    case 'finger+--copy':
    case 'fingerprint+--copy': {
      await copyToClipboard(fingerprint).then(
        () => {
          result = 'Copied fingerprint to clipboard successfully.';
        },
        () => {
          result = 'Unable to write to clipboard.';
        },
      );
      break;
    }
    case 'public+--copy': {
      let fullpubkey: string;
      try {
        fullpubkey = await fetchPublicKey();
      } catch {
        result = 'Unable to load the public key. Get it at /PGP.txt.';
        break;
      }
      await copyToClipboard(fullpubkey).then(
        () => {
          result = 'Copied public key to clipboard successfully.';
        },
        () => {
          result = 'Unable to write to clipboard.';
        },
      );
      break;
    }
    case 'public': {
      try {
        result = await fetchPublicKey();
      } catch {
        result = 'Unable to load the public key. Get it at /PGP.txt.';
      }
      break;
    }
    case 'private':
    case 'private+--copy': {
      result = "Hey! That's private. :P";
      break;
    }
    default: {
      result = `Option not suported.\n` + gpgUsage.getUsage();
    }
  }
  return result;
};

// export const username = async (args?: string[]): Promise<string> => {
//   const newname = args.join('+');
//   window.localStorage.setItem('ps1user', newname);
//   return 'Username changed to ' + newname;
// };

// export const exit = async (args?: string[]): Promise<string> => {
//   return 'Goodbye.';
// };

export const credits = (args?: string[]): string => {
  var credits = '';
  credits += `Repo: <a href="${packageJson.repository.url}" target="_blank">${packageJson.repository.url}</a>\n`;
  credits += `Forked from: <a href="https://github.com/m4tt72/terminal">https://github.com/m4tt72/terminal</a>\n`;
  return credits;
};

export const banner = (args?: string[]): string => {
  return `
  ╔██████╗ ██████╗ ██████╗ ███████╗██████╗ ███████╗███████╗██████╗ ██╗  ██╗   ██╗
  ██╔════╝██╔═══██╗██╔══██╗██╔════╝██╔══██╗██╔════╝██╔════╝██╔══██╗██║  ╚██╗ ██╔╝
  ██║     ██║   ██║██║  ██║█████╗  ██║  ██║█████╗  █████╗  ██████╔╝██║   ╚████╔╝ 
  ██║     ██║   ██║██║  ██║██╔══╝  ██║  ██║██╔══╝  ██╔══╝  ██╔═══╝ ██║    ╚██╔╝  
  ╚██████╗╚██████╔╝██████╔╝███████╗██████╔╝███████╗███████╗██║██╗  ███████╗██║   
   ╚═════╝ ╚═════╝ ╚═════╝ ╚══════╝╚═════╝ ╚══════╝╚══════╝╚═╝╚═╝  ╚══════╝╚═╝  v${packageJson.version}

                            [ .: aka Sierra Thacker :. ]
                              
Quick reference: 'about', 'email', 'portfolio', 'gpg'
Type 'help' to see list of available commands.

`;
};
