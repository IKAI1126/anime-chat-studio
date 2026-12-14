import { Composition, CalculateMetadataFunction } from 'remotion';
import { Chat } from './Chat';
import sample from '../data/chat.json';
import { Project, sequencePlan, phoneSettings } from './story';

const metadata: CalculateMetadataFunction<Project> = ({ props }) => {
  const story = sequencePlan(props);
  return {
    width: story.cfg.width,
    height: story.cfg.height,
    durationInFrames: story.duration,
    fps: story.cfg.fps,
  };
};
export const Root = () => (
  <>
    <Composition
      id="Phone"
      component={Chat}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={515}
      defaultProps={{ messages: sample.messages, settings: phoneSettings }}
      calculateMetadata={metadata}
    />
    <Composition
      id="Chat"
      component={Chat}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={480}
      defaultProps={{ messages: sample.messages }}
      calculateMetadata={metadata}
    />
  </>
);
