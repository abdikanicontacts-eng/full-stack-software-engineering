
import { Link, useParams } from 'react-router-dom'

const communities = [
  {
    id: '1',
    name: 'Technology',
    description: 'Connect with people interested in technology.',
    type: 'Technology',
  },
  {
    id: '2',
    name: 'Education',
    description: 'Share knowledge and learning opportunities.',
    type: 'Education',
  },
  {
    id: '3',
    name: 'Sports',
    description: 'Connect with sports lovers and teams.',
    type: 'Sports',
  },
]

function CommunityPage() {
  const { id } = useParams()

  const community = communities.find((item) => item.id === id)

  if (!community) {
    return <h1>Community not found</h1>
  }

  return (
    <div>
      <h1>{community.name}</h1>
      <p>{community.description}</p>
      <p>Category: {community.type}</p>
      <Link to="/communities">Back to Communities</Link>
    </div>
  )
}

export default CommunityPage
