import { Fragment } from "react/jsx-runtime";
import { getPersonById, type TeamMember } from "../../../../data/content";
import TeamMemberCard from "./TeamMemberCard";


function ProjectTeamWindow({ team }: { team: TeamMember[] | undefined }) {
    if (team)
        return (
            <>
                <div className="project-team">
                    {team.map((teamMember, i) => {
                        const person = getPersonById(teamMember.id);
                        const isLast = i >= team.length - 1

                        if (person) return <Fragment key={teamMember.id}>
                            {person?.link ?
                                <a
                                    href={person.link}
                                    target="_blank"
                                    key={i}
                                    className="team-member"
                                >
                                    <TeamMemberCard person={person} roles={teamMember.roles} />
                                </a>
                                :
                                <div key={i} className="team-member">
                                    <TeamMemberCard person={person} roles={teamMember.roles} />
                                </div>
                            }
                            {!isLast && <div className="list-separator" aria-hidden={true} />}
                        </Fragment>
                    })}
                </div>
            </>
        );
}

export default ProjectTeamWindow;
