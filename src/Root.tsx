import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource/jetbrains-mono/400.css';
import {Composition} from 'remotion';
import {VIDEO} from './video/constants';
import {fixtureProps} from './video/fixtures';
import {PriceBoard} from './video/PriceBoard';

export const RemotionRoot = () => (
  <Composition
    id="PriceBoard"
    component={PriceBoard}
    width={VIDEO.width}
    height={VIDEO.height}
    fps={VIDEO.fps}
    durationInFrames={VIDEO.frames}
    defaultProps={fixtureProps}
  />
);
