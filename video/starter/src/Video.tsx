import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile } from "remotion";
import { brand } from "./brand";
import { FPS, TRANSITION_FRAMES, type Scene, type VideoProps } from "./storyboard";
import { seam } from "./seams";
import { Caption, EndScene, PointScene, ScreenScene, TitleScene } from "./scenes";

const SceneView = ({ scene }: { scene: Scene }) => {
  switch (scene.kind) {
    case "title":
      return <TitleScene kicker={scene.kicker} headline={scene.headline} />;
    case "point":
      return <PointScene headline={scene.headline} keywords={scene.keywords} />;
    case "screen":
      return <ScreenScene headline={scene.headline} image={scene.image} label={scene.label} />;
    case "end":
      return <EndScene cta={scene.cta} url={scene.url} />;
  }
};

export const Video = ({ scenes, captions, voiceover, music }: VideoProps) => (
  <AbsoluteFill style={{ backgroundColor: brand.colors.screen }}>
    <TransitionSeries>
      {scenes.flatMap((scene, i) => [
        ...(i > 0 && scene.seam !== "cut"
          ? [
              <TransitionSeries.Transition
                key={`t-${scene.id}`}
                presentation={seam(scene.seam ?? "left")}
                timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
              />,
            ]
          : []),
        <TransitionSeries.Sequence
          key={scene.id}
          name={scene.id}
          durationInFrames={Math.round(scene.seconds * FPS)}
        >
          <SceneView scene={scene} />
          {captions && scene.vo ? <Caption text={scene.vo} /> : null}
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
    {voiceover ? <Audio src={staticFile(voiceover)} /> : null}
    {music ? <Audio src={staticFile(music)} volume={voiceover ? 0.12 : 0.5} /> : null}
  </AbsoluteFill>
);
